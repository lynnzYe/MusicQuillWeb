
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

  offTimeStamp?: number; // For offline refinement, we need duration for a better estimate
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
  measure?: number; // Measure number (this is the finalized measure number)

  // Helper variables
  midiEvent?: RawMidiEvent // Tracking for time signature inference 
  offlineFix?: boolean;
  inferedMeasure?: number; // estimated measure number from online MBT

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
  enabled: boolean
}


/*********************************
 * Beat (phase) Tracking Products
 *********************************/

export interface BeatPoint { // For offline refinement
  timestamp: number; // MIDI clock
  tactus: number;    // 0, 1, 2, 3...  For online MBT, this is temporary. Always prefer BpPos's tactus information
  tatum: number;     // Sub-division index
  isAnchor: boolean; // True if this is a downbeat by user foot tappping
  midiPtr: RawMidiEvent
  id: string; // ID that maps to each beatpoint object
  
  // Auxiliary attr
  duration?: number; // note duration for note type (quarter/eighth etc.) In units of tactus
  isOnline?: boolean; // Whether this is interpolated from online MBT
  _globalTactus?: number; // Helps onlineMBT know the distance between two BeatPoint for duration update
}

export interface BpPos {
  tactus: number;
  tatum: number;
  beatpoints: BeatPoint[];
  timestamp: number; // The "ideal" grid time (median of group)
  isAnchor: boolean;

  // Auxiliary tmp variables:
  _globalTactus?: number;
}

export interface BpMeasure {
  bpPositions: BpPos[];
  meter: [number, number]; // e.g., [4, 4]
  nTactus: number

  _isOnline?: boolean
}