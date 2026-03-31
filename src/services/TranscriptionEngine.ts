
import { deprecate } from 'util';
import { BEAT_THRES, DOWNBEAT_THRES } from '../model/OnlineMBT';
import {
  RawMidiEvent,
  Measure,
  StructuredNote,
  ScoreState,
  ModelStatus
} from '../types/types';
import { convertStructuredNotesToMeasures, NaiveOnlineInterpolator, OnlineInterpolator } from './Interpolator';
import { ModelRegistry } from './ModelRegistry';

export const emptyMeasure =
{
  measures: JSON.parse(JSON.stringify([{
    number: 1,
    notes: [],
    timeSignature: [4, 4],
    keySignature: 0
  }]))
};


;

export class TranscriptionEngine {
  private models: ModelRegistry

  private rawEvents: RawMidiEvent[] = [];
  private activeNotes: Map<number, RawMidiEvent> = new Map();
  private measures: Measure[] = [];
  private currentBlockMidi: RawMidiEvent[] = [];

  // Interpolators
  private onlineInterpolator: OnlineInterpolator

  // Auxiliary states
  private beatPredTimes: number[] // List of predicted beat times (thresholded) (ideally we should work with probabilities)
  private downbeatPredTimes: number[] // // List of predicted downbeat times (thresholded

  private beatProbs: number[]
  private downbeatProbs: number[]

  constructor(modelRegistroy: ModelRegistry) {
    this.models = modelRegistroy
    this.onlineInterpolator = new NaiveOnlineInterpolator()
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
    this.beatProbs = []
    this.downbeatProbs = []
    this.activeNotes.clear();
    this.measures = [this.createEmptyMeasure(1)];
    this.currentBlockMidi = [];
    // Add model (hidden state) reset here
    this.models.resetAll()
    this.onlineInterpolator.reset()
  }

  async dispose() {
    await this.models.disposeAll()
  }

  /**
   * @deprecated use trackBeat to post message to worker.
   */
  async trackBeatProb(event: RawMidiEvent) {
    if (event.type === 'on' && this.models.beatTracker) {
      const [beatProb, downbeatProb] = await this.models.beatTracker.track(event.timestamp / 1000, event.pitch, event.velocity);
      this.beatProbs.push(beatProb)
      this.downbeatProbs.push(downbeatProb)
    }
    let retBeatProb = this.beatProbs.length > 0 ? this.beatProbs[this.beatProbs.length - 1] : 0
    let retDownbeatProb = this.downbeatProbs.length > 0 ? this.downbeatProbs[this.downbeatProbs.length - 1] : 0
    return [retBeatProb, retDownbeatProb]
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

  predictHandType(event: RawMidiEvent) {
    return this.models.handSeparator.classify(event.pitch)
  }


  /**
   * @deprecated - see transcribeMidi
   */
  async drawMidiEvent(event: RawMidiEvent, updateSheetCB: (state: ScoreState) => void, predBeatProb?: number, predDownbeatProb?: number) {
    if (!this.models.isAllLoaded) {
      console.warn("TranscriptionEngine: models are not all loaded!")
      return
    }

    // Filter out common MIDI noise if necessary (like active sensing)
    if (event.velocity === undefined) return;

    this.rawEvents.push(event);
    this.currentBlockMidi.push(event);

    // let retBeatProb = this.beatProbs.length > 0 ? this.beatProbs[this.beatProbs.length - 1] : 0
    // let retDownbeatProb = this.downbeatProbs.length > 0 ? this.downbeatProbs[this.downbeatProbs.length - 1] : 0

    if (event.type === 'on') {
      this.activeNotes.set(event.pitch, event);

      // Inference for beat tracking
      let [beatProb, downbeatProb] = [0, 0]
      if (predBeatProb == null || predDownbeatProb == null) {
        console.debug("Running - internal beat tracking. You may want to avoid this as some heuristic post processing done out outside");
        [beatProb, downbeatProb] = await this.trackBeat(event);
      } else {
        [beatProb, downbeatProb] = [predBeatProb, predDownbeatProb]
      }
      // console.debug("Bdb Prob:", beatProb, downbeatProb, 'event:', event)
      event.beatType = (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) ? (downbeatProb > DOWNBEAT_THRES ? 'db' : 'b') : 'n'
      event.handType = this.predictHandType(event)

      // If we detect a beat (>0.5 prob), we commit the current block of notes
      if (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) {
        // console.debug("Beat predicted:", beatProb, downbeatProb)
        const newStructNotes = this.onlineInterpolator.processBeat(event.timestamp, this.currentBlockMidi)
        this.currentBlockMidi = [] // Clear pending MIDI
        // console.debug("new Struct Note list:", newStructNotes)
        this.measures = convertStructuredNotesToMeasures(newStructNotes) // Replace all measures with updated StructuredNotes
        // this.processBlock(downbeatProb > DOWNBEAT_THRES);
        updateSheetCB(this.getScoreState());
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
    this.currentBlockMidi.push(event);

    if (event.type === 'on') {
      this.activeNotes.set(event.pitch, event);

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
        const newStructNotes = this.onlineInterpolator.processBeat(event.timestamp, this.currentBlockMidi)
        this.currentBlockMidi = [] // Clear pending MIDI
        // console.debug("new Struct Note list:", newStructNotes)
        this.measures = convertStructuredNotesToMeasures(newStructNotes) // Replace all measures with updated StructuredNotes
        // this.processBlock(downbeatProb > DOWNBEAT_THRES);
        postMessage({
          type: "scoreUpdate",
          scoreState: this.getScoreState()
        })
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
    return {
      measures: JSON.parse(JSON.stringify(this.measures))
    };
  }

  getRawHistory() {
    return this.rawEvents;
  }
}
