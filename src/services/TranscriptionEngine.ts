
import { BEAT_THRES, DOWNBEAT_THRES } from '../model/OnlineMBT';
import {
  RawMidiEvent,
  Measure,
  StructuredNote,
  ScoreState
} from '../types/types';
import { OnlineInterpolator } from './Interpolator';
import { ModelRegistry, ModelStatus } from './ModelRegistry';

const INTERPOLATE_LEN = 5 // use the past k beat time to interpolate beat label


function convertStructuredNotesToMeasures(structNotes: StructuredNote[]) {
  /**
   * Loseless conversion from StructuredNote[] to Measure[]
   */
  throw "NotImplementedErr"
  return []
}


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

  private currentQuarterPos: number = 0;
  private currentMeasureNum: number = 1;

  constructor(modelRegistroy: ModelRegistry) {
    this.models = modelRegistroy
    this.onlineInterpolator = new OnlineInterpolator()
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
    this.currentQuarterPos = 0;
    this.currentMeasureNum = 1;

    // Add model (hidden state) reset here
    //...
  }

  dispose() {
    /**
     * Remember to dispose!
     */
    this.models.dispose()
  }

  /**
   * Main entry point for new MIDI events.
   * Various update frequency depending on the model type
   * 
   * [Online Midi Beat Tracking]
   * - Only triggers a callback (updateSheetCB) when a logical 'block' (beat) is finalized.
   */
  handleMidiEvent(event: RawMidiEvent, updateSheetCB: (state: ScoreState) => void) {
    if (!this.models.isLoaded) {
      console.warn("TranscriptionEngine: models are not all loaded!")
      return
    }

    // Filter out common MIDI noise if necessary (like active sensing)
    if (event.velocity === undefined) return;

    this.rawEvents.push(event);

    let currBeatProb = this.beatProbs.length > 0 ? this.beatProbs[this.beatProbs.length - 1] : 0
    let currDownbeatProb = this.downbeatProbs.length > 0 ? this.downbeatProbs[this.downbeatProbs.length - 1] : 0

    if (event.type === 'on') {
      this.activeNotes.set(event.pitch, event);
      this.currentBlockMidi.push(event);

      // Inference for beat tracking
      const [beatProb, downbeatProb] = this.models.beatTracker.track(event.timestamp, event.pitch, event.velocity);
      currBeatProb = beatProb
      currDownbeatProb = downbeatProb
      this.beatProbs.push(beatProb)
      this.downbeatProbs.push(downbeatProb)
      // console.debug("Beat prob:", beatProb, downbeatProb)

      // If we detect a beat (>0.5 prob), we commit the current block of notes
      if (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) {
        // const newStructNotes = this.onlineInterpolator.processBeat(event.timestamp, downbeatProb > DOWNBEAT_THRES, this.currentBlockMidi)
        // this.measures = convertStructuredNotesToMeasures(newStructNotes) // Replace all measures with updated StructuredNotes
        this.processBlock(downbeatProb > DOWNBEAT_THRES);
        updateSheetCB(this.getScoreState());
      }
    } else {
      // For simple online transcription, we can often ignore 'off' 
      // or use it to calculate accurate durations in offline correction.
      this.activeNotes.delete(event.pitch);
    }
    return [currBeatProb, currDownbeatProb]
  }

  private processBlock(isDownbeat: boolean) {
    // TODO: logic delegated to interpolator.

    // Convert current block MIDI into structured notes
    const newNotes: StructuredNote[] = this.currentBlockMidi
      .filter(e => e.type === 'on')
      .map((e, idx) => ({
        id: `${e.timestamp}-${e.pitch}-${idx}`,
        pitch: e.pitch,
        duration: 1.0, // Simplification: snap to quarter for now
        onset: this.currentQuarterPos,
        staff: e.pitch < 60 ? 2 : 1, // Split at Middle C
        voice: 1,
        measure: this.measures.length - 1
      }));

    const currentMeasure = this.measures[this.measures.length - 1];
    currentMeasure.notes.push(...newNotes);

    // Update position pointers
    this.currentQuarterPos += 1;
    this.currentBlockMidi = [];

    // Check if we need a new measure
    if (this.currentQuarterPos >= currentMeasure.timeSignature[0] || isDownbeat) {
      this.currentMeasureNum++;
      this.measures.push(this.createEmptyMeasure(this.currentMeasureNum));
      this.currentQuarterPos = 0;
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
