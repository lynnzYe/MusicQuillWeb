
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
import { beatPointsToMeasure, bpMeasureToScoreMeasures, measureToScoreState } from './BeatPointToScore'

export const emptyMeasure =
{
  measures: JSON.parse(JSON.stringify([{
    number: 1,
    notes: [],
    timeSignature: [4, 4],
    keySignature: 0
  }]))
};

const REFINE_DBT_BUFFER_COUNT = 4; // max wait n downbeats since last offline update to trigger a new one
const REFINE_BUFFER_NOTE_COUNT = 30; // If no downbeats predicted, max number of notes to wait for since last update
// Setting LOOKAHEAD_NOTE_COUNT = 0 ~-> causal beat tracking
const LOOKAHEAD_NOTE_COUNT = 10; // OfflineMBT predict up to k notes from the latest MIDI event (for better context)
const OFFLINE_CTX_MAX_LEN = 64 // save up to n beat tokens (e.g. 192 = 96 notes) for context. longer context = slower + should be more accurate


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
  private onlineInterpolatorOld?: OnlineInterpolator | null
  private onlineBeatInterpolator: OnlineBeatInterpolator

  /********************************************************************************
   * Auxiliary states
   * - They store internal states for specific transcription logics
   * - Remember to reset them in this.reset()
   *******************************************************************************/
  private rawEvents: RawMidiEvent[] = []; // All performed raw midi events
  private rawOnsetEvents: RawMidiEvent[] = [] // stores note-on event only

  // Beat tracking states
  private beatPoints: BeatPoint[] = [] // Stores both online and offline beat (phase) prediction results

  // Online MBT specific auxiliary states
  private activeNotes: Map<number, RawMidiEvent> = new Map();
  private currentBlockMidi: RawMidiEvent[] = []; // Online MBT triggers update per each predicted beat

  private beatProbs: number[] = []
  private downbeatProbs: number[] = []

  // Offline MBT auxiliary states
  private enableOffline = true;
  private pendingDownbeatCount = 0; // number of downbeats elapsed since last offline refinement
  private pendingNoteCount = 0; // number of note-on events elapsed since last offline refinement
  private offlinePtr = 0; // Points to the idx of last midi event updated by offline refinement

  private offCurrMeter = [4, 4] // resolve conflict with meter from online inference (supposed to be less constrained, tactus-based)


  /*****************************************************************************
   * Begin of class functions
   *****************************************************************************/
  constructor(modelRegistroy: ModelRegistry) {
    this.models = modelRegistroy
    this.onlineInterpolatorOld = null  // new NaiveOnlineInterpolator()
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
    this.rawOnsetEvents = []
    this._measures = [this.createEmptyMeasure(1)];
    this.activeNotes.clear();
    this.structNoteMap.clear()
    this.structuredNotes = [];

    // Online helper
    this.beatProbs = []
    this.downbeatProbs = []
    this.currentBlockMidi = [];

    // Offline helper
    // this.enableOffline = true    // maybe do not reset this model
    this.offlinePtr = 0
    this.pendingNoteCount = 0
    this.pendingDownbeatCount = 0
    this.beatPoints = []

    this.offCurrMeter = [4, 4]

    // Add model (hidden state) reset here
    this.models.resetAll()

    this.onlineBeatInterpolator.reset()
    // this.onlineInterpolatorOld.reset()
  }

  async dispose() {
    await this.models.disposeAll()
  }

  /**
   * Function to convert beatpoints to StructuredNote[], and finally trigger a score repaint
   * - we work with "BeatPoints", one-to-one mapped with each note-on event. 
   * - this.beatPoints contain beat labels from both online and offline MBT
   */
  private updateScore(beatPoints: BeatPoint[]) {
    // console.debug("score update!", this.beatPoints.slice(0, 10))
    const copyPoints = structuredClone(beatPoints)
    const startT = performance.now()
    // console.debug("check beatpoints:", structuredClone(this.beatPoints))
    const bpMeasures = beatPointsToMeasure(copyPoints)
    const scoreMeasures = bpMeasureToScoreMeasures(bpMeasures)
    const score = measureToScoreState(scoreMeasures)
    // console.debug("score conversion took:", performance.now() - startT, 'ms')
    // console.debug("score:", score)
    postMessage({
      type: "scoreUpdate",
      scoreState: score
    })
  }

  /**
     * Online MBT for online transcription.
     * V1: it couples score note creation with beat interpolation and hence complicates the logic when trying to integrate offline transcription.
     * @param event 
     * @param predBeatProb 
     * @param predDownbeatProb 
     */
  async onlineTranscription(event: RawMidiEvent, predBeatProb?: number, predDownbeatProb?: number) {
    if (event.type != 'on') {
      return false // Skip non note-on event
    }
    // Inference for beat tracking
    let [beatProb, downbeatProb] = [0, 0]
    if (predBeatProb == null || predDownbeatProb == null) {
      console.warn("Running internal beat tracking");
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
      this.updateScore(this.beatPoints)
      this.currentBlockMidi = [] // compute blocks to transcribe online
      return true
    }
    return false
  }

  /**
  * Offline beat phase tracking for offline transcription refinement
  * - modify this.beatPoints in place with predicted beat points
  * @param midiNoteSeq 
  */
  async offlineTranscription() {
    // 1. Obtain input to the offline model
    const [startIdx, endIdx] = this.calOfflineUpdateSpan()
    const midiSeq = this.rawOnsetEvents.slice(startIdx, endIdx)

    // [ctx..., new notes], ctx range: [0 or ptr - ctx_len, ptr]
    // case 0: len = ptr - 0 = ptr
    // case ptr - ctx_len: len = ptr - (ptr - ctx_len) = ctx_len
    const nNoteContext = Math.min(OFFLINE_CTX_MAX_LEN, this.offlinePtr - startIdx)
    const targetNoteCount = Math.max(0, endIdx - LOOKAHEAD_NOTE_COUNT - this.offlinePtr)
    assert(nNoteContext + targetNoteCount <= midiSeq.length, `History(${nNoteContext}) + target(${targetNoteCount}) must <= midi seq${midiSeq.length}`)
    if (targetNoteCount == 0) {
      console.debug("offlineTranscription: targetNoteCount is zero thus skip prediction, offlinePtr:", this.offlinePtr, 'target range:', [startIdx, endIdx])
      return
    }

    // Find a segment from past beat predictions as context to the model (one-to-one correspondance with midiseq)
    const pastBpTokens = this.bPointToTokens(this.beatPoints.slice(startIdx, startIdx + nNoteContext))
    if (this.offlinePtr == 0) {
      assert(pastBpTokens.length == 0) // If points to the first note, context must be empty
    }

    // console.debug("offset span:", startIdx, endIdx, 'context n note:', nNoteContext, 'tokens:', pastBpTokens, 'target notecount:', targetNoteCount)

    // 2. Perform beat phase tracking (abandon the last n notes to obtain a more accurate estimation)
    let beatPhase = await this.trackBeatPhase(midiSeq, pastBpTokens, targetNoteCount)
    assert(beatPhase.length == targetNoteCount, `we want ${targetNoteCount} beat points but received ${beatPhase.length}`)
    this.offlinePtr += targetNoteCount
    // console.debug("Pred beatphase: ", beatPhase)
    // console.debug("Length check. beatphase len:", beatPhase.length, 'midi length', midiSeq.length, 'target slice:', [nNoteContext, nNoteContext + targetNoteCount])

    // 3. Update state
    const newBeatPoints = this.beatPhaseToBeatPoints(midiSeq.slice(nNoteContext, nNoteContext + targetNoteCount), beatPhase)

    // console.debug("Old beat points:", structuredClone(this.beatPoints))
    this.beatPoints.splice(startIdx + nNoteContext, startIdx + nNoteContext + targetNoteCount, ...newBeatPoints)
    // console.debug("New beat points:", structuredClone(this.beatPoints))
    // 4. Trigger score rerender
    // Score rerender will be trigger by the next online beat tracking update
  }

  public resetPendingCounters() {
    this.pendingNoteCount = 0;
    this.pendingDownbeatCount = 0;
    console.debug("Counters reset: Offline task acknowledged.");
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
   * @returns 
   */
  async trackBeatPhase(noteSeq: RawMidiEvent[], contextToken: number[] = [], maxNote: number = -1): Promise<number[][]> {
    // 1. Tokenize midi events in this sequence
    const tokens = this.models.bpTracker!.tokenizer.tokenizeDt(noteSeq) // Assumes Dt. make sure to change this if model is changed TODO @Bmois 
    // console.debug("Beat phase: input tokens -", tokens)

    // 2. Run offline encoder decoder inference
    const generated = await this.models.bpTracker!.predict(tokens, maxNote, contextToken)
    // console.debug("Beat phase pred token length", generated.length) // Contains full decoder token including BOS and past history

    // 3. Return beat phase label for each MIDI event
    const beatPhase = this.models.bpTracker!.tokenizer.decodeBeat(generated) // BOS filtered
    // console.debug("Beat phase: decoded bp length", beatPhase.length)
    return beatPhase.slice(contextToken.length / 2, contextToken.length / 2 + maxNote) // Return new beat phase only
  }

  predictHandType(event: RawMidiEvent) {
    return this.models.handSeparator!.classify(event.pitch)
  }

  public setOfflineStatus(status: boolean) {
    this.enableOffline = status
  }


  /**
   * Decide when to trigger offline refinement. (buffered update, or even stream)
   * 1. When num downbeats > REFINE_DBT_BUFFER_COUNT are predicted since last update 
   * 2. When num of notes > REFINE_BUFFER_NOTE_COUNT since last update
   * @returns whether an offline refinement should be triggered
   */
  shouldOfflineRefine(): boolean {
    if (!this.enableOffline) { return false }
    if (this.pendingDownbeatCount > REFINE_DBT_BUFFER_COUNT || this.pendingNoteCount > REFINE_BUFFER_NOTE_COUNT) {
      return true
    }
    return false
  }

  /**
   * Calculate the range of MIDI events from this.rawEvents to be fed to offline MBT.
   */
  private calOfflineUpdateSpan() {
    // Include n previous context tokens
    const startIdx = Math.max(0, this.offlinePtr - OFFLINE_CTX_MAX_LEN, 0)
    // Use the maximum possible context we have
    const endIdx = Math.min(this.rawOnsetEvents.length, startIdx + this.models.bpTracker!.tokenizer.maxNoteCount()) // Maximum possible end idx
    console.debug("callOfflineRange:", startIdx, endIdx, 'vs rawlength:', this.rawOnsetEvents.length) // usually bounded by rawEvents.length (due to inference frequency)
    return [startIdx, endIdx]
  }

  // Util functions for offline beat tracking
  bPointToTokens(beatPoints: BeatPoint[]): number[] {
    if (beatPoints.length == 0) { return [] }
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
        midiPtr: midiEvent,
        isOnline: false,
      };
    });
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

  public isAllLoaded() {
    return this.models.isAllLoaded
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
      console.warn("Running internal beat tracking");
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
      const intpResult = this.onlineInterpolatorOld!.processBeat(event.timestamp, this.currentBlockMidi)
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

  public midiStateUpdate(event: RawMidiEvent, downbeatProb: number) {
    this.rawEvents.push(event);
    this.currentBlockMidi.push(event); // Stateful
    if (event.type === 'on') {
      this.rawOnsetEvents.push(event)
      this.activeNotes.set(event.pitch, event);
      if (downbeatProb >= 0.5) {
        this.pendingDownbeatCount += 1
      }
      this.pendingNoteCount += 1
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
   * This is the old transcribeMidi logic (now moved to worker for concurrent processing)
   * @deprecated
   */
  async transcribeMidiOld(event: RawMidiEvent, predBeatProb?: number, predDownbeatProb?: number) {
    console.warn("This is old transcription logic, left for legacy")
    // Post message to worker
    if (!this.models.isAllLoaded) {
      console.warn("TranscriptionEngine: models are not all loaded!")
      return
    }
    // Filter out common MIDI noise if necessary (like active sensing)
    if (event.velocity === undefined) return;

    // this.rawEvents.push(event); // conflict with current isolated state update
    this.currentBlockMidi.push(event); // Stateful

    if (event.type === 'on') {
      this.activeNotes.set(event.pitch, event);

      /*********************************************
       * Online Transcription (fast, high priority)
       *********************************************/
      // const processed = await this.onlineTranscriptionOld(event, predBeatProb, predDownbeatProb)
      const processed = await this.onlineTranscription(event, predBeatProb, predDownbeatProb)
      if (processed) {
        this.currentBlockMidi = []
      }

      /**************************************
       * Offline Transcription (slower)
       **************************************/
      // State update - accumulate how many downbeats/notes elapsed since last update
      if (predDownbeatProb! >= 0.5) {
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

}



/**
 * [This is old logic for online transcription]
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
    if (!measureMap.has(note.measure!)) measureMap.set(note.measure!, []);
    measureMap.get(note.measure!)!.push(note);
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
 * [this is old logic for old online transcription]
 * [heuristic absorbed to bpMeasureToScoreMeasures]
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
