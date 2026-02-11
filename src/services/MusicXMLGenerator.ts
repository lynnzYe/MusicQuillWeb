
import { ScoreState, Measure, StructuredNote } from '../types/types';

export class MusicXMLGenerator {
  static midiToName(pitch: number): { step: string; octave: number; alter: number } {
    const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const oct = Math.floor(pitch / 12) - 1;
    const nameIndex = pitch % 12;
    const name = names[nameIndex];
    const step = name[0];
    const alter = name.includes('#') ? 1 : 0;
    return { step, octave: oct, alter };
  }

  static generate(state: ScoreState): string {
    const measuresXml = state.measures.map(m => this.measureToXml(m)).join('\n');

    return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0">
  <work><work-title>Live Piano Transcription</work-title></work>
  <part-list>
    <score-part id="P1">
      <part-name>Piano</part-name>
    </score-part>
  </part-list>
  <part id="P1">
    ${measuresXml}
  </part>
</score-partwise>`;
  }

  private static measureToXml(measure: Measure): string {
    const isFirst = measure.number === 1;
    const attributes = isFirst ? `
      <attributes>
        <divisions>4</divisions>
        <key><fifths>${measure.keySignature}</fifths></key>
        <time>
          <beats>${measure.timeSignature[0]}</beats>
          <beat-type>${measure.timeSignature[1]}</beat-type>
        </time>
        <staves>2</staves>
        <clef number="1">
          <sign>G</sign>
          <line>2</line>
        </clef>
        <clef number="2">
          <sign>F</sign>
          <line>4</line>
        </clef>
      </attributes>` : '';

    const renderStaff = (notes: StructuredNote[], staffNum: number) => {
      if (notes.length === 0) {
        return `
        <note>
          <rest/>
          <duration>${measure.timeSignature[0] * 4}</duration>
          <type>whole</type>
          <voice>1</voice>
          <staff>${staffNum}</staff>
        </note>`;
      }
      
      return notes.map(n => {
        const { step, octave, alter } = this.midiToName(n.pitch);
        const duration = Math.max(1, Math.round(n.duration * 4)); 
        return `
        <note>
          <pitch>
            <step>${step}</step>
            ${alter !== 0 ? `<alter>${alter}</alter>` : ''}
            <octave>${octave}</octave>
          </pitch>
          <duration>${duration}</duration>
          <voice>${n.voice}</voice>
          <type>${this.durationToType(n.duration)}</type>
          <staff>${staffNum}</staff>
        </note>`;
      }).join('');
    };

    const staff1 = measure.notes.filter(n => n.staff === 1).sort((a,b) => a.onset - b.onset);
    const staff2 = measure.notes.filter(n => n.staff === 2).sort((a,b) => a.onset - b.onset);

    return `
    <measure number="${measure.number}">
      ${attributes}
      ${renderStaff(staff1, 1)}
      <backup><duration>${measure.timeSignature[0] * 4}</duration></backup>
      ${renderStaff(staff2, 2)}
    </measure>`;
  }

  private static durationToType(duration: number): string {
    if (duration >= 4) return 'whole';
    if (duration >= 2) return 'half';
    if (duration >= 1) return 'quarter';
    if (duration >= 0.5) return 'eighth';
    if (duration >= 0.25) return '16th';
    return '32nd';
  }
}
