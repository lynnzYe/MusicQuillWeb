
import { deprecate } from 'util';
import { BEAT_THRES, DOWNBEAT_THRES } from '../model/OnlineMBT';
import {
  RawMidiEvent,
  Measure,
  StructuredNote,
  ScoreState,
  ModelStatus,
  BeatPoint,
  BpMeasure,
  BpPos
} from '../types/types';
import { MAX_QUARTER_MEASURE } from '../types/music'

import { NaiveOnlineInterpolator, OnlineBeatInterpolator, onlineBeatPointsToBPMeasures, OnlineInterpolator } from './OnlineInterpolator';
import { ModelRegistry } from './ModelRegistry';
import { getMidiID, METER_TO_TACTUS, assert } from '../util/util';
import { offlineBeatPointsToBPMeasures } from './OfflineInterpolator'


export const emptyMeasure =
{
  measures: JSON.parse(JSON.stringify([{
    number: 1,
    notes: [],
    timeSignature: [4, 4],
    keySignature: 0
  }]))
};

const REFINE_DBT_BUFFER_COUNT = 5; // max wait n downbeats since last offline update to trigger a new one
const REFINE_BUFFER_NOTE_COUNT = 30; // If no downbeats predicted, max number of notes to wait for since last update
// Setting LOOKAHEAD_NOTE_COUNT = 0 ~-> causal beat tracking
const LOOKAHEAD_NOTE_COUNT = 10; // OfflineMBT predict up to k notes from the latest MIDI event (for better context)
const OFFLINE_CTX_MAX_LEN = 192 // save up to 192 beat tokens (= 96 notes) for context. longer context = slower + should be more accurate


/////////////////////////////////////////////////
/*             START OF MAIN LOGIC             */
/////////////////////////////////////////////////


export class TranscriptionEngine {
  private models: ModelRegistry // All ML models stored in this variable

  /******************************************************************************
   * @var structuredNotes
   * This is the central data structure for both online and offline transcription.
   * - stores transcription result (to be converted to musicxml).
   * - Modifications should all occur on this variable.
   * - All ScoreUpdates will query this variable.
  *******************************************************************************/
  private structuredNotes: StructuredNote[] = []; // Stores all qunatized MIDI notes
  private structNoteMap = new Map<string, StructuredNote>(); // Stores mapping from MIDI id to struct note. Obtain MIDI id by getMidiID

  // DO NOT MODIFY!!  This is automatically generated from structuredNotes, as a sequence measures ready to be converted to xml
  private _measures: Measure[] = [this.createEmptyMeasure(1)];

  /***********************************************************************************
   * Post-processing methods: beat / beat phase prediction results alone aren't suffice for score conversion
   * - For online mbt, we need to handle FN, build beat grid, quantize pos
   * - For offline mbt, we need to reconcile prediction results with current score
   ***********************************************************************************/
  private onlineInterpolatorOld: OnlineInterpolator
  private onlineBeatInterpolator: OnlineBeatInterpolator

  /********************************************************************************
   * Auxiliary states
   * - They store internal states for specific transcription logics
   * - Remember to reset them in this.reset()
   *******************************************************************************/
  private rawEvents: RawMidiEvent[] = []; // All performed raw midi events

  // Beat tracking states
  private beatPoints: BeatPoint[] = [] // Stores past beat phase prediction results for continuous update

  // Online MBT specific auxiliary states
  private activeNotes: Map<number, RawMidiEvent> = new Map();
  private currentBlockMidi: RawMidiEvent[] = []; // Online MBT triggers update per each predicted beat

  private beatProbs: number[]
  private downbeatProbs: number[]

  // Offline MBT auxiliary states
  private pendingDownbeatCount = 0; // number of downbeats elapsed since last offline refinement
  private pendingNoteCount = 0; // number of note-on events elapsed since last offline refinement
  private offlinePtr = 0; // Points to the idx of last midi event updated by offline refinement

  private offCurrMeter = [4, 4] // resolve conflict with meter from online inference (supposed to be less constrained, tactus-based)
  private offCurrMeasure = 0 // resolve measure number conflict with online inference results


  /*****************************************************************************
   * Begin of class functions
   *****************************************************************************/
  constructor(modelRegistroy: ModelRegistry) {
    this.models = modelRegistroy
    this.onlineInterpolatorOld = new NaiveOnlineInterpolator()
    this.onlineBeatInterpolator = new OnlineBeatInterpolator()
    this.reset();
  }

  async init(): Promise<ModelStatus[]> {
    /**
     * Initialize all models and run test
     * :return: Promise - model status
     */
    // 
    const modelStats = this.models.loadAll()
    this.reset()
    return modelStats
  }

  reset() {
    this.rawEvents = [];
    this._measures = [this.createEmptyMeasure(1)];
    this.activeNotes.clear();
    this.structNoteMap.clear()
    this.structuredNotes = [];

    // Online helper
    this.beatProbs = []
    this.downbeatProbs = []
    this.currentBlockMidi = [];

    // Offline helper
    this.offlinePtr = 0
    this.pendingNoteCount = 0
    this.pendingDownbeatCount = 0
    this.beatPoints = []

    this.offCurrMeter = [4, 4]
    this.offCurrMeasure = 0

    // Add model (hidden state) reset here
    this.models.resetAll()
    this.onlineInterpolatorOld.reset()
  }

  async dispose() {
    await this.models.disposeAll()
  }

  /**
   * Function to convert beatpoints to StructuredNote[], and finally trigger a score repaint
   * - we work with "BeatPoints", one-to-one mapped with each note-on event. 
   * - this.beatPoints contain beat labels from both online and offline MBT
   */
  private updateScore() {
    const bpMeasures = beatPointsToMeasure(this.beatPoints)

  }

  /**
   * Main entry point for transcribing new MIDI events. 
   * - performs a variety of model inferences (per event or/and at a certain Hz)
   * - updates list of StructuredNote[]
   * - converted to Xml later
   * @param event 
   * @param predBeatProb     when you want to perform beat tracking separately (e.g. for visualization)
   * @param predDownbeatProb and pass the inference result (avoid calling twice)
   * @returns 
   */
  async transcribeMidi(event: RawMidiEvent, predBeatProb?: number, predDownbeatProb?: number) {
    // Post message to worker
    if (!this.models.isAllLoaded) {
      console.warn("TranscriptionEngine: models are not all loaded!")
      return
    }
    // Filter out common MIDI noise if necessary (like active sensing)
    if (event.velocity === undefined) return;

    this.rawEvents.push(event);
    this.currentBlockMidi.push(event); // Stateful

    if (event.type === 'on') {
      this.activeNotes.set(event.pitch, event);

      /**************************************
       * Online Transcription (high priority)
       **************************************/
      // const processed = await this.onlineTranscriptionOld(event, predBeatProb, predDownbeatProb)
      const processed = await this.onlineTranscription(event, predBeatProb, predDownbeatProb)
      if (processed) {
        this.currentBlockMidi = []
      }

      /**************************************
       * Offline Transcription
       **************************************/
      // State update - accumulate how many downbeats/notes elapsed since last update
      if (predDownbeatProb >= 0.5) {
        this.pendingDownbeatCount += 1
      }
      this.pendingNoteCount += 1
      // Determine whether to trigger an offlineTranscription
      if (this.shouldOfflineRefine()) {
        console.debug("Trigger offline:", this.pendingNoteCount, this.pendingDownbeatCount)
        // await this.offlineTranscription()
        this.pendingDownbeatCount = 0
        this.pendingNoteCount = 0
      }


    } else if (event.type == 'off') {
      // For online transcription, we can ignore 'off' 
      this.activeNotes.delete(event.pitch);
    } else if (event.type == 'cc') {
      // Continuous control event. may use this as hint for downbeat
    } else {
      console.warn("received unknown event type:", event)
    }
  }

  /**
     * Online MBT for online transcription.
     * V1: it couples score note creation with beat interpolation and hence complicates the logic when trying to integrate offline transcription.
     * @param event 
     * @param predBeatProb 
     * @param predDownbeatProb 
     */
  async onlineTranscription(event: RawMidiEvent, predBeatProb?: number, predDownbeatProb?: number) {
    // Inference for beat tracking
    let [beatProb, downbeatProb] = [0, 0]
    if (predBeatProb == null || predDownbeatProb == null) {
      console.info("Running internal beat tracking");
      [beatProb, downbeatProb] = await this.trackBeat(event);
    } else {
      [beatProb, downbeatProb] = [predBeatProb, predDownbeatProb]
    }
    // console.debug("Bdb Prob:", beatProb, downbeatProb, 'event:', event)
    event.beatType = (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) ? (downbeatProb > DOWNBEAT_THRES ? 'db' : 'b') : 'n'
    // console.debug(this.models.beatTracker, this.models.handSeparator)
    event.handType = this.predictHandType(event)
    // console.debug("Beat prob:", beatProb, downbeatProb)

    // If we detect a beat (>0.5 prob), we commit the current block of notes
    if (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) {
      const newBeatPoints = this.onlineBeatInterpolator.processBeat(event.timestamp, this.currentBlockMidi)
      this.beatPoints.push(...newBeatPoints)

      // call score update, which calls both offline beatpoints to measure and online points to measure -> seamlessly integrated 
      throw Error("Not implemented")
      // console.debug("add new Struct Note list:", intpResult.snotes)
      // this.structuredNotes.push(...intpResult.snotes)
      // intpResult.snoteMap.forEach((value, key) => {
      //   this.structNoteMap.set(key, value);
      // });

      // this.processBlock(downbeatProb > DOWNBEAT_THRES);
      postMessage({
        type: "scoreUpdate",
        scoreState: this.getScoreState()
      })
      return true
    }
    return false
  }

  /**
  * Offline beat phase tracking for offline transcription refinement
  * 1. Store BeatPoints (mapping beat phase pred to MIDI notes - we need this to update StructuredNote)
  * 2. Get Beat Phase prediction for new notes.
  * 3. Integrate to history
  * @param midiNoteSeq 
  */
  async offlineTranscription() {
    console.debug("Start of offline transcription")
    // 1. Obtain input to the offline model
    const [startIdx, endIdx] = this.calOfflineUpdateSpan()
    const midiSeq = this.rawEvents.slice(startIdx, endIdx)

    // [ctx..., new notes], ctx range: [0 or ptr - ctx_len, ptr]
    // case 0: len = ptr - 0 = ptr
    // case ptr - ctx_len: len = ptr - (ptr - ctx_len) = ctx_len
    const nNoteContext = Math.min(OFFLINE_CTX_MAX_LEN, this.offlinePtr)
    if (this.beatPoints.length != this.offlinePtr) {
      console.warn("pastBeatpoint length != offlinePtr", this.beatPoints.length, this.offlinePtr)
    }

    // Find a segment from past beat predictions as context to the model
    const beatPointStart = Math.max(0, this.beatPoints.length - nNoteContext)
    const pastBpTokens = this.bPointToTokens(this.beatPoints.slice(beatPointStart))

    // 2. Perform beat phase tracking (abandon the last n notes to obtain a more accurate estimation)
    let beatPhase = await this.trackBeatPhase(midiSeq, pastBpTokens)
    beatPhase = beatPhase.slice(0, Math.max(0, beatPhase.length - LOOKAHEAD_NOTE_COUNT))

    // 3. Update state
    const newBeatPoints = this.beatPhaseToBeatPoints(midiSeq, beatPhase)
    this.beatPoints.push(...newBeatPoints)

    // 4. Trigger score rerender
    this.refineScore(this.beatPoints)

    // 5. We need to worry about OnlineMBT's measure / meter, as updating the history changes both
    // - offlinePtr also points to the start of online mbt result
    // - for simplicity, we can just cut short and start a new measure fitting online MBT's logic.
    // - but we will need to worry about meter change -> OnlineMBT's duration should be in the unit of nearest offline meter


    this.offlinePtr += beatPhase.length
    // this.pendingDownbeatCount = 0 this.pendingNoteCount = 0 handled output of offlineTranscription
    throw Error("NotImplemented")
  }

  /**
   * Given list of up-to-date beat points, calculate measure/meter and update StructuredNote
   * @param midiNotes 
   * @param beatPhase 
   * @param startIdx 
   * @param endIdx 
   */
  refineScore(beatPoints: BeatPoint[]) {
    // 1. Group BeatPoints into measures and positions
    const bpMeasures: BpMeasure[] = offlineBeatPointsToBPMeasures(beatPoints);

    bpMeasures.forEach((measure, measureIdx) => {
      const [num, den] = measure.meter;

      // Determine how many beats (in the meter's unit) are in a single Tactus
      const tactusCount = METER_TO_TACTUS[den]?.[num] ?? 1;
      const nBeatsPerTactus = num / tactusCount;
      assert(nBeatsPerTactus % 2 == 0, 'nBeatsPerTactus must be an integer')

      // Scale factor to turn meter units (e.g., 8ths or 16ths) into Quarters
      const quartersPerBeat = 4 / den;

      measure.bpPositions.forEach((pos) => {
        // Calculate rhythmic position within the measure in quarter notes
        // Formula: (Tactus Index + Fractional Tatum) * Beats/Tactus * Quarter/Beat
        const tatumOffset = pos.tatum / 24.0;
        const onsetInQuarters = (pos.tactus + tatumOffset) * nBeatsPerTactus * quartersPerBeat;

        // Update every note associated with this rhythmic position
        pos.beatpoints.forEach((bp) => {
          const midiId = getMidiID(bp.midiPtr);
          const structNote = this.structNoteMap.get(midiId);

          if (structNote) {
            structNote.measure = measureIdx; // 0-indexed measure number
            structNote.onset = onsetInQuarters;
            structNote.offlineFix = true;
            structNote.bpPoint = bp; // Link back to the source prediction
          } else {
            console.warn(`StructuredNote not found for MIDI ID: ${midiId}`);
          }
        });
      });
    });

    console.info(`Score refinement complete for ${bpMeasures.length} measures.`);
  }


  bPointToTokens(beatPoints: BeatPoint[]): number[] {
    const beatPhase: number[][] = beatPoints.map(bp => [bp.tactus, bp.tatum]);
    return this.models.bpTracker!.tokenizer.tokenizeBeat(beatPhase);
  }

  beatPhaseToBeatPoints(midiseq: RawMidiEvent[], beatPhase: number[][]): BeatPoint[] {
    // 1. Sanity Check: Ensure the model output matches the MIDI input length
    if (midiseq.length !== beatPhase.length) {
      throw new Error(`beatPhaseToBeatPoints length mismatch: MIDI ${midiseq.length}, BeatPhase ${beatPhase.length}`);
    }

    // 2. Map the 1-1 relationship
    return midiseq.map((midiEvent, index) => {
      const [tactus, tatum] = beatPhase[index];

      return {
        timestamp: midiEvent.timestamp,
        tactus: tactus,
        tatum: tatum,
        isAnchor: !!midiEvent.isDbtGuide, // TODO handle guide better - record anchor timestamp use CC, stick to nearest tatum==0
        midiPtr: midiEvent
      };
    });
  }

  /**
   * Track beat and downbeat probability for current input event (stateful)
   * @param event timestamp excpected in miliseconds
   * @param hint  if true, override beat/downbeat pred with 1, else fallback to prev predicted label
   * @returns 
   */
  async trackBeat(event: RawMidiEvent, hint?: boolean) {
    if (event.type === 'on' && this.models.beatTracker) {
      let [beatProb, downbeatProb] = await this.models.beatTracker.track(event.timestamp / 1000, event.pitch, event.velocity);
      if (hint) {
        beatProb = 1
        downbeatProb = 1
      }
      this.beatProbs.push(beatProb)
      this.downbeatProbs.push(downbeatProb)
    }
    let retBeatProb = this.beatProbs.length > 0 ? this.beatProbs[this.beatProbs.length - 1] : 0
    let retDownbeatProb = this.downbeatProbs.length > 0 ? this.downbeatProbs[this.downbeatProbs.length - 1] : 0
    postMessage({
      type: "beatProbUpdate",
      beatProb: retBeatProb,
      downbeatProb: retDownbeatProb,
      event: event
    })
    return [retBeatProb, retDownbeatProb]
  }

  /**
   * Offline beat phase tracking.
   * @param midiBlock 
   */
  async trackBeatPhase(noteSeq: RawMidiEvent[], contextBp: number[] = []) {
    // 1. Tokenize midi events in this sequence
    const tokens = this.models.bpTracker!.tokenizer.tokenizeDt(noteSeq) // Assumes Dt. make sure to change this if model is changed TODO @Bmois 
    console.debug("Beat phase: input tokens -", tokens)

    // 2. Run offline encoder decoder inference
    const generated = await this.models.bpTracker.predict(tokens, -1, contextBp)
    console.debug("Beat phase: pred tokens", generated)

    // 3. Return beat phase label for each MIDI event
    const beatPhase = this.models.bpTracker.tokenizer.decodeBeat(generated)
    console.debug("Beat phase: decoded bp", beatPhase)
    return beatPhase.slice(contextBp.length) // Return new beat phase only
  }

  predictHandType(event: RawMidiEvent) {
    return this.models.handSeparator.classify(event.pitch)
  }


  /**
   * Decide when to trigger offline refinement. (buffered update, or even stream)
   * 1. When num downbeats > REFINE_DBT_BUFFER_COUNT are predicted since last update 
   * 2. When num of notes > REFINE_BUFFER_NOTE_COUNT since last update
   * @returns whether an offline refinement should be triggered
   */
  shouldOfflineRefine(): boolean {
    // this.pendingDownbeatCount > REFINE_DBT_BUFFER_COUNT ||
    if (this.pendingNoteCount > REFINE_BUFFER_NOTE_COUNT) {
      return true
    }
    return false
  }

  /**
   * Calculate the range of MIDI events from this.rawEvents to be fed to offline MBT.
   */
  private calOfflineUpdateSpan() {
    const startIdx = Math.max(0, this.offlinePtr - OFFLINE_CTX_MAX_LEN, 0) // Include n previous context tokens
    const endIdx = Math.min(this.rawEvents.length, startIdx + this.models.bpTracker!.tokenizer.maxNoteCount()) // Maximum possible end idx
    console.debug("callOfflineRange:", startIdx, endIdx, 'vs rawlength:', this.rawEvents.length) // usually bounded by rawEvents.length (due to inference frequency)
    return [startIdx, endIdx]
  }

  private createEmptyMeasure(num: number): Measure {
    return {
      number: num,
      notes: [],
      timeSignature: [4, 4],
      keySignature: 0
    };
  }

  getScoreState(): ScoreState {
    // Return a deep-ish clone to avoid reference issues
    this._measures = convertStructuredNotesToMeasures(this.structuredNotes)
    return {
      measures: JSON.parse(JSON.stringify(this._measures))
    };
  }

  getRawHistory() {
    return this.rawEvents;
  }

  /**
   * Online MBT for online transcription.
   * V1: it couples score note creation with beat interpolation and hence complicates the logic when trying to integrate offline transcription.
   * @param event 
   * @param predBeatProb 
   * @param predDownbeatProb 
   */
  async onlineTranscriptionOld(event: RawMidiEvent, predBeatProb?: number, predDownbeatProb?: number) {
    // Inference for beat tracking
    let [beatProb, downbeatProb] = [0, 0]
    if (predBeatProb == null || predDownbeatProb == null) {
      console.info("Running internal beat tracking");
      [beatProb, downbeatProb] = await this.trackBeat(event);
    } else {
      [beatProb, downbeatProb] = [predBeatProb, predDownbeatProb]
    }
    // console.debug("Bdb Prob:", beatProb, downbeatProb, 'event:', event)
    event.beatType = (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) ? (downbeatProb > DOWNBEAT_THRES ? 'db' : 'b') : 'n'
    // console.debug(this.models.beatTracker, this.models.handSeparator)
    event.handType = this.predictHandType(event)
    // console.debug("Beat prob:", beatProb, downbeatProb)

    // If we detect a beat (>0.5 prob), we commit the current block of notes
    if (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) {
      // console.debug("Beat predicted:", beatProb, downbeatProb)
      const intpResult = this.onlineInterpolatorOld.processBeat(event.timestamp, this.currentBlockMidi)
      // console.debug("add new Struct Note list:", intpResult.snotes)
      this.structuredNotes.push(...intpResult.snotes)
      intpResult.snoteMap.forEach((value, key) => {
        this.structNoteMap.set(key, value);
      });

      // this.processBlock(downbeatProb > DOWNBEAT_THRES);
      postMessage({
        type: "scoreUpdate",
        scoreState: this.getScoreState()
      })
      return true
    }
    return false
  }
}


export function beatPointsToMeasure(beatPoints: BeatPoint[]): BpMeasure[] {
  if (beatPoints.length == 0) { return [] }

  // 1. divide beatpoints into online and offline beat points
  const onlinePoints = beatPoints.filter(bp => bp.isOnline === true);
  const offlinePoints = beatPoints.filter(bp => !bp.isOnline);

  const onlineMeasures = onlineBeatPointsToBPMeasures(onlinePoints) // TODO @Bmois add cc guidance parsing here
  const offlineMeasures = offlineBeatPointsToBPMeasures(offlinePoints)

  return [...offlineMeasures, ...onlineMeasures] // Offline should precede as this is the old beat points
}

export function bpMeasureToScoreMeasures(bpMeasures: BpMeasure[]): Measure[] {
  if (bpMeasures.length == 0) { return [] }

  throw Error("Not implemented")
}




/**
 * Converts a flat array of StructuredNotes into grouped Measures,
 * using predicted beats to calculate dynamic time signatures and strictly
 * clipping durations to avoid overlap and boundary violations.
 */
export function convertStructuredNotesToMeasures(
  structNotes: StructuredNote[],
  cleanupRest: boolean = true
): Measure[] {
  if (structNotes.length === 0) {
    return [{ number: 1, notes: [], timeSignature: [4, 4], keySignature: 0 }];
  }

  // 1. Group notes by their assigned measure number
  const measureMap = new Map<number, StructuredNote[]>();
  for (const note of structNotes) {
    if (!measureMap.has(note.measure)) measureMap.set(note.measure, []);
    measureMap.get(note.measure)!.push(note);
  }

  const sortedMeasureNumbers = Array.from(measureMap.keys()).sort((a, b) => a - b);
  const measures: Measure[] = [];

  for (let i = 0; i < sortedMeasureNumbers.length; i++) {
    const mNum = sortedMeasureNumbers[i];
    const rawNotes = measureMap.get(mNum)!;

    // 2. Infer Time Signature from beat labels
    const beatNotes = rawNotes.filter(n => n.midiEvent && n.midiEvent.beatType !== 'n');

    let inferredBeats = 4; // Default to 4
    if (beatNotes.length > 0) {
      const maxBeatOnset = Math.max(...beatNotes.map(n => n.onset));
      inferredBeats = Math.round(maxBeatOnset) + 1;
    } else {
      // Fallback to content-based extent if no beats were specifically predicted
      const maxExtent = rawNotes.reduce((max, n) => Math.max(max, n.onset + n.duration), 0);
      inferredBeats = Math.max(1, Math.ceil(maxExtent));
    }

    // Clamp to a reasonable range
    inferredBeats = Math.min(MAX_QUARTER_MEASURE, Math.max(1, inferredBeats));

    // 3. Apply strict clipping heuristics
    const cleanedNotes = applyScoreHeuristics(rawNotes, inferredBeats, cleanupRest);
    // console.debug("cleaned Notes:", cleanedNotes)
    measures.push({
      number: mNum,
      notes: cleanedNotes,
      timeSignature: [inferredBeats, 4],
      keySignature: 0
    });
  }
  // console.debug("Mm:", measures)
  return measures;
}

/**
 * Heuristic cleanup for transcription aesthetics:
 * 1. Clips durations so they never exceed the next note's onset in the same staff/voice.
 * 2. Clips durations and onsets to stay within the inferred measure boundary.
 */
function applyScoreHeuristics(notes: StructuredNote[], measureLength: number, cleanupRest: boolean = false): StructuredNote[] {
  // Sort primarily by staff and onset for sequential processing
  const sorted = notes.map(n => ({ ...n })).sort((a, b) => {
    if (a.staff !== b.staff) return a.staff - b.staff;
    if (a.voice !== b.voice) return a.voice - b.voice;
    return a.onset - b.onset;
  });

  const result: StructuredNote[] = [];

  // Group notes by staff-voice keys for sequential duration capping
  const grouped: Record<string, StructuredNote[]> = {};
  for (const note of sorted) {
    const key = `${note.staff}-${note.voice || 1}`;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(note);
  }

  for (const key in grouped) {
    const voiceNotes = grouped[key];
    for (let i = 0; i < voiceNotes.length; i++) {
      const curr = voiceNotes[i];

      // A. Ensure onset is within bounds
      if (curr.onset >= measureLength) {
        curr.onset = Math.max(0, measureLength - 0.25);
      }

      // 2. Find the next onset in this voice that is strictly greater than current onset
      // This ensures that all notes in a chord have the same 'availableSpace' relative to the next event.
      let nextOnset = measureLength;
      for (let j = 0; j < voiceNotes.length; j++) {
        // Use a small epsilon to safely handle floating point precision
        if (voiceNotes[j].onset > curr.onset + 0.01) {
          if (voiceNotes[j].onset < nextOnset) {
            nextOnset = voiceNotes[j].onset;
          }
        }
      }

      const availableSpace = nextOnset - curr.onset;

      // Quantize current duration to the 16th grid (0.25)
      curr.duration = Math.round(curr.duration * 4) / 4;

      if (cleanupRest) {
        const gap = availableSpace - curr.duration;
        // If the gap is small (<= 0.5 quarters, which covers 8th and 16th rests), 
        // extend the note to meet the next note's onset.
        if (gap > 0 && gap <= 0.51) {
          curr.duration = availableSpace;
        }
      }

      // Final safety clamp: duration shouldn't exceed available space
      if (curr.duration > availableSpace + 0.01) {
        curr.duration = Math.max(0.25, Math.round(availableSpace * 4) / 4);
      }

      // Ensure minimum duration of a 16th note
      if (curr.duration <= 0) curr.duration = 0.25;

      result.push(curr);
    }
  }
  // Secondary sort to ensure output order matches staff and onset
  return result.sort((a, b) => (a.staff - b.staff) || (a.onset - b.onset));
}
