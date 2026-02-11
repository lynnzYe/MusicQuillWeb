
import { BEAT_THRES, DOWNBEAT_THRES } from '../model/OnlineMBT';
import {
  RawMidiEvent,
  Measure,
  StructuredNote,
  ScoreState
} from '../types/types';
import { trackBeat } from './BeatTracker';
import { ModelRegistry, ModelStatus } from './ModelRegistry';

export class TranscriptionEngine {
  private models: ModelRegistry

  private rawEvents: RawMidiEvent[] = [];
  private activeNotes: Map<number, RawMidiEvent> = new Map();
  private measures: Measure[] = [];
  private currentBlockMidi: RawMidiEvent[] = [];

  private currentQuarterPos: number = 0;
  private currentMeasureNum: number = 1;

  constructor(modelRegistroy: ModelRegistry) {
    this.models = modelRegistroy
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
    this.activeNotes.clear();
    this.measures = [this.createEmptyMeasure(1)];
    this.currentBlockMidi = [];
    this.currentQuarterPos = 0;
    this.currentMeasureNum = 1;

    // Add model (hidden state) reset here
    //...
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

    if (event.type === 'on') {
      this.activeNotes.set(event.pitch, event);
      this.currentBlockMidi.push(event);

      // Inference for beat tracking
      const [beatProb, downbeatProb] = this.models.beatTracker.track(event.timestamp, event.pitch, event.velocity);

      // If we detect a beat (>0.5 prob), we commit the current block of notes
      if (beatProb > BEAT_THRES) {
        this.processBlock(downbeatProb > DOWNBEAT_THRES);
        updateSheetCB(this.getScoreState());
      }
    } else {
      // For simple online transcription, we can often ignore 'off' 
      // or use it to calculate accurate durations in offline correction.
      this.activeNotes.delete(event.pitch);
    }
  }

  private processBlock(isDownbeat: boolean) {
    // Convert current block MIDI into structured notes
    const newNotes: StructuredNote[] = this.currentBlockMidi
      .filter(e => e.type === 'on')
      .map((e, idx) => ({
        id: `${e.timestamp}-${e.pitch}-${idx}`,
        pitch: e.pitch,
        duration: 1.0, // Simplification: snap to quarter for now
        onset: this.currentQuarterPos,
        staff: e.pitch < 60 ? 2 : 1, // Split at Middle C
        voice: 1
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
