import { BeatPoint } from "../services/OfflineInterpolator";

export type Pitch = number;
export type Velocity = number;

export interface RawMidiEvent {
  pitch: Pitch;
  velocity: Velocity;
  timestamp: number;
  type: 'on' | 'off' | 'cc';

  // Auxiliary attributes just for convenience.
  beatType?: 'b' | 'db' | 'n'; // Beat, downbeat, normal
  isDbtGuide?: boolean;
  handType?: 'treble' | 'bass';
  channel?: number
}

// Added to resolve import error in App.tsx
export interface MidiPortInfo {
  id: string;
  name: string;
}

/**
 * StructuredNote has a one-to-one mapping with each RawMidiEvent note-on
 * We rely on this relationship for offline score update.
 */
export interface StructuredNote {
  id: string;
  pitch: Pitch;
  duration: number; // in quarters (1.0 = quarter, 0.5 = eighth)
  onset: number;    // onset relative to measure start in quarters
  staff: number;    // 1 for Right hand, 2 for Left hand
  voice: number;
  measure: number; // Measure number

  // Helper variables
  midiEvent?: RawMidiEvent // Tracking for time signature inference 
  offlineFix?: boolean;

  bpPoint?: BeatPoint // Stores offline MBT pred result for post-processing
  // Remember to set reference to bpPoint after score update
}

export interface Measure {
  number: number;
  notes: StructuredNote[];
  timeSignature: [number, number]; // [numerator, denominator]
  keySignature: number; // fifths (0 = C Major)
}

export interface ScoreState {
  measures: Measure[];
}

export interface ModelStatus {
  name: string;
  passedTest: boolean;
}
