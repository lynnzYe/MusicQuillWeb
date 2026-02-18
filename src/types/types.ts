
export type Pitch = number;
export type Velocity = number;

export interface RawMidiEvent {
  pitch: Pitch;
  velocity: Velocity;
  timestamp: number;
  type: 'on' | 'off' | 'cc';
  beatType?: 'b' | 'db' | 'n' // Beat, downbeat, normal
  handType?: 'treble' | 'bass'
}

// Added to resolve import error in App.tsx
export interface MidiPortInfo {
  id: string;
  name: string;
}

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

export enum TranscriptionMode {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE'
}

export interface ModelStatus {
  name: string;
  passedTest: boolean;
}
