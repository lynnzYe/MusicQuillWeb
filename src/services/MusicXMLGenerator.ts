
import { Measure, ScoreState, StructuredNote } from "../types/types";
import { assert } from "../util/util";

const DIVISIONS = 480;

// Semantic Colors for UI Feedback in Notation
const COLOR_ON_BEAT = "#454274a1";   // Indigo
const COLOR_OFFLINE_FIX = "#000000"; // Amber
const COLOR_PERFECT = "#000000";    // Emerald (Both)
const COLOR_DEFAULT = "#6e6e6e";

export function convertScoreToMusicXML(score: ScoreState): string {
  let partsXml = '';
  score.measures.forEach((measure, index) => {
    partsXml += buildMeasureXml(measure, index === 0);
  });

  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/musicxml.org/dtds/partwise.dtd">
<score-partwise version="3.1">
  <part-list>
    <score-part id="P1">
      <part-name>Piano</part-name>
      <score-instrument id="P1-I1"><instrument-name>Piano</instrument-name></score-instrument>
    </score-part>
  </part-list>
  <part id="P1">${partsXml}</part>
</score-partwise>`;
}

function buildMeasureXml(measure: Measure, isFirstMeasure: boolean): string {
  const [beats, beatType] = measure.timeSignature || [4, 4];
  const timeSigQuarters = beats * (4 / beatType);

  let maxQuarters = timeSigQuarters;
  measure.notes.forEach(n => {
    maxQuarters = Math.max(maxQuarters, n.onset + n.duration);
  });

  const totalDivs = Math.round(maxQuarters * DIVISIONS);

  let xml = `<measure number="${measure.number}">`;
  if (isFirstMeasure) {
    xml += `
      <attributes>
        <divisions>${DIVISIONS}</divisions>
        <key><fifths>${measure.keySignature || 0}</fifths></key>
        <time><beats>${beats}</beats><beat-type>${beatType}</beat-type></time>
        <staves>2</staves>
        <clef number="1"><sign>G</sign><line>2</line></clef>
        <clef number="2"><sign>F</sign><line>4</line></clef>
      </attributes>`;
  }

  const voiceMap = groupNotesByStaffVoice(measure.notes);
  const voiceKeys = Array.from(voiceMap.keys()).sort();

  voiceKeys.forEach((key, idx) => {
    const [staff, voice] = key.split('-').map(Number);
    const xmlVoice = staff === 1 ? voice : (voice + 4);
    xml += renderVoiceLine(voiceMap.get(key)!, totalDivs, staff, xmlVoice, measure.keySignature);
    if (idx < voiceKeys.length - 1) {
      xml += `<backup><duration>${totalDivs}</duration></backup>`;
    }
  });

  const renderedStaves = new Set(measure.notes.map(n => n.staff));
  [1, 2].forEach(s => {
    if (!renderedStaves.has(s)) {
      if (s === 2 && renderedStaves.has(1)) xml += `<backup><duration>${totalDivs}</duration></backup>`;
      xml += decomposeDuration(totalDivs, s, s === 1 ? 1 : 5, true);
    }
  });

  xml += `</measure>`;
  return xml;
}

function renderVoiceLine(notes: StructuredNote[], totalDivs: number, staff: number, voice: number, keySignature: number): string {
  let xml = '';
  let cursor = 0;
  const onsetMap = new Map<number, StructuredNote[]>();
  notes.forEach(n => {
    const onsetDivs = Math.round(n.onset * DIVISIONS);
    if (!onsetMap.has(onsetDivs)) onsetMap.set(onsetDivs, []);
    onsetMap.get(onsetDivs)!.push(n);
  });
  const sortedOnsets = Array.from(onsetMap.keys()).sort((a, b) => a - b);

  sortedOnsets.forEach(onsetDivs => {
    if (onsetDivs > cursor) {
      xml += decomposeDuration(onsetDivs - cursor, staff, voice, true);
      cursor = onsetDivs;
    }
    const chord = onsetMap.get(onsetDivs)!;
    const durDivs = Math.round(chord[0].duration * DIVISIONS);
    chord.forEach((n, i) => {
      xml += createNoteXml(n, durDivs, i > 0, staff, voice, keySignature);
    });
    cursor += durDivs;
  });

  if (cursor < totalDivs) {
    xml += decomposeDuration(totalDivs - cursor, staff, voice, true);
  }
  return xml;
}

function decomposeDuration(duration: number, staff: number, voice: number, isRest: boolean): string {
  let remaining = Math.round(duration);
  let xml = '';
  const standards = [
    { type: 'whole', val: 4 * DIVISIONS },
    { type: 'half', val: 2 * DIVISIONS },
    { type: 'quarter', val: 1 * DIVISIONS },
    { type: 'eighth', val: 0.5 * DIVISIONS },
    { type: '16th', val: 0.25 * DIVISIONS }
  ];
  while (remaining > 0) {
    const std = standards.find(s => s.val <= remaining + 2) || standards[standards.length - 1];
    const actual = Math.min(std.val, remaining);
    xml += `<note>
      ${isRest ? '<rest/>' : ''}
      <duration>${Math.round(actual)}</duration>
      <voice>${voice}</voice>
      <type>${std.type}</type>
      <staff>${staff}</staff>
    </note>`;
    remaining -= actual;
    if (remaining < 1) break;
  }
  return xml;
}

function createNoteXml(note: StructuredNote, duration: number, isChord: boolean, staff: number, voice: number, keySignature: number): string {
  // const { step, alter, octave } = midiToPitch(note.pitch);
  const { step, alter, octave } = midiToSpelledPitch(note.pitch, keySignature);
  const { type, dots } = getNoteTypeAndDots(duration);

  let noteColor = COLOR_DEFAULT;
  if (note.midiEvent?.beatType != 'n' && note.offlineFix) noteColor = COLOR_PERFECT;
  else if (note.midiEvent?.beatType != 'n') noteColor = COLOR_ON_BEAT;
  else if (note.offlineFix) noteColor = COLOR_OFFLINE_FIX;

  let xml = `<note color="${noteColor}">
    ${isChord ? '<chord/>' : ''}
    <pitch><step>${step}</step>${alter ? `<alter>${alter}</alter>` : ''}<octave>${octave}</octave></pitch>
    <duration>${Math.round(duration)}</duration>
    <voice>${voice}</voice>
    <type color="${noteColor}">${type}</type>
    <type>${type}</type>`;
  for (let i = 0; i < dots; i++) xml += '<dot/>';
  xml += `<staff>${staff}</staff></note>`;
  return xml;
}

function groupNotesByStaffVoice(notes: StructuredNote[]) {
  const map = new Map<string, StructuredNote[]>();
  notes.forEach(n => {
    const key = `${n.staff}-${n.voice || 1}`;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(n);
  });
  return map;
}

function getNoteTypeAndDots(duration: number): { type: string, dots: number } {
  const q = duration / DIVISIONS;
  const EPS = 0.05;
  if (q >= 4.0 - EPS) return { type: 'whole', dots: 0 };
  if (q >= 3.0 - EPS) return { type: 'half', dots: 1 };
  if (q >= 2.0 - EPS) return { type: 'half', dots: 0 };
  if (q >= 1.5 - EPS) return { type: 'quarter', dots: 1 };
  if (q >= 1.0 - EPS) return { type: 'quarter', dots: 0 };
  if (q >= 0.75 - EPS) return { type: 'eighth', dots: 1 };
  if (q >= 0.5 - EPS) return { type: 'eighth', dots: 0 };
  if (q >= 0.375 - EPS) return { type: '16th', dots: 1 };
  return { type: '16th', dots: 0 };
}

function midiToPitch(midi: number) {
  const steps = ['C', 'C', 'D', 'D', 'E', 'F', 'F', 'G', 'G', 'A', 'A', 'B'];
  const alters = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
  return { step: steps[midi % 12], alter: alters[midi % 12], octave: Math.floor(midi / 12) - 1 };
}


// Sharps: F, C, G, D, A, E, B (first sharp is F (Gmaj), then C (Dmaj), ...)
const sharpOrder = [5, 0, 7, 2, 9, 4, 11];
// Flats: B, E, A, D, G, C, F
const flatOrder = [11, 4, 9, 2, 7, 0, 5];
const chromaticMap: Record<number, { stepIncre: number, alter: number }> = {
  1: { stepIncre: -1, alter: 1 },
  3: { stepIncre: 1, alter: -1 },
  6: { stepIncre: -1, alter: 1 },
  8: { stepIncre: -1, alter: 1 }, // e.g. G# in C maj. This is to count for minor keys +6 +7 s.d. but sacrifices iv chord ;_; mode mixture - Ab
  10: { stepIncre: 1, alter: -1 }
};


function findDiatonicSpelling(pitchClass: number, fifth: number) {
  const keyAlters: Record<number, number> = {};
  if (fifth > 0) {
    for (let i = 0; i < fifth; i++) keyAlters[sharpOrder[i]] = 1;
  } else if (fifth < 0) {
    for (let i = 0; i < Math.abs(fifth); i++) keyAlters[flatOrder[i]] = -1;
  }

  const standardMap: Record<number, { step: string, alter: number }> = {
    0: { step: 'C', alter: 0 },
    2: { step: 'D', alter: 0 },
    4: { step: 'E', alter: 0 },
    5: { step: 'F', alter: 0 },
    7: { step: 'G', alter: 0 },
    9: { step: 'A', alter: 0 },
    11: { step: 'B', alter: 0 }
  };

  for (const [pc, spell] of Object.entries(standardMap)) {
    const p = parseInt(pc);
    const accidental = keyAlters[p] || 0;
    const actualPitchClass = (p + accidental + 12) % 12;

    if (actualPitchClass === pitchClass) {
      return { step: spell.step, alter: accidental };
    }
  }
  return { step: null, alter: null }
}

function getRelativePitchClass(pitchClass: number, fifths: number): number {
  // 1. Calculate the Tonic (Root) of the key.
  // Each step in the circle of fifths adds 7 semitones.
  const tonicPitchClass = (fifths * 7 % 12 + 12) % 12;

  // 2. Subtract Tonic from the MIDI pitch class to get the distance.
  return (pitchClass - tonicPitchClass + 12) % 12;
}


export function midiToSpelledPitch(midi: number, fifth: number) {
  const pitchClass = midi % 12;
  const octave = Math.floor(midi / 12) - 1;

  // 1. Check diatonic - if so immediately return
  const { step, alter } = findDiatonicSpelling(midi % 12, fifth)
  if (step != null) {
    return { step: step, alter: alter, octave: octave }
  }
  // console.debug("step:", step)

  // 2. Case Chromatic: how to "spell" non-diatonic notes
  const relativePitchClass = getRelativePitchClass(pitchClass, fifth)
  // After applying the stepIncre, the pitch should definitely be one of the diatonics.
  const relPitchInfo = chromaticMap[relativePitchClass]
  const basePitch = (pitchClass + relPitchInfo.stepIncre + 12) % 12 // basePitch must be diatonic
  const { step: baseStep, alter: baseAlter } = findDiatonicSpelling(basePitch, fifth)
  // console.debug('modulator', pitchClass, 'after mod:', basePitch, pitchClass, relPitchInfo)
  assert((baseStep != null) && (baseAlter != null), 'step must be diatonic after modulating chromatics')
  return {
    step: baseStep,
    alter: baseAlter! + relPitchInfo.alter,
    octave
  };
}