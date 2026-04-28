
import { Measure, ScoreState, StructuredNote } from "../types/types";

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
    xml += renderVoiceLine(voiceMap.get(key)!, totalDivs, staff, xmlVoice);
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

function renderVoiceLine(notes: StructuredNote[], totalDivs: number, staff: number, voice: number): string {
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
      xml += createNoteXml(n, durDivs, i > 0, staff, voice);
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

function createNoteXml(note: StructuredNote, duration: number, isChord: boolean, staff: number, voice: number): string {
  const { step, alter, octave } = midiToPitch(note.pitch);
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
