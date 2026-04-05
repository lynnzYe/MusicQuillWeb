import { BeatPoint, BpMeasure, Measure, ScoreState, StructuredNote } from "../types/types";
import { assert, getMidiID, METER_TO_TACTUS } from "../util/util";
import { offlineBeatPointsToBPMeasures } from "./OfflineInterpolator";
import { onlineBeatPointsToBPMeasures } from "./OnlineInterpolator";


export function beatPointsToMeasure(beatPoints: BeatPoint[]): BpMeasure[] {
    if (beatPoints.length == 0) { return [] }

    // 1. divide beatpoints into online and offline beat points
    const onlinePoints = beatPoints.filter(bp => bp.isOnline === true);
    const offlinePoints = beatPoints.filter(bp => !bp.isOnline);

    const onlineMeasures = onlineBeatPointsToBPMeasures(onlinePoints) // TODO @Bmois add cc guidance parsing here
    const offlineMeasures = offlineBeatPointsToBPMeasures(offlinePoints)

    return [...offlineMeasures, ...onlineMeasures] // Offline should precede as this is the old beat points
}

export function bpMeasureToScoreMeasures(bpMeasures: BpMeasure[]): Measure[] {
    if (bpMeasures.length == 0) { return [] }
    const measures: Measure[] = []

    bpMeasures.forEach((measure, measureIdx) => {
        const m: Measure = { timeSignature: measure.meter, number: measureIdx + 1, keySignature: 0, notes: [] }

        const [num, den] = measure.meter;

        // Determine how many beats (in the meter's unit) are in a single Tactus
        const tactusCount = METER_TO_TACTUS[den]?.[num] ?? 1;
        const nBeatsPerTactus = num / tactusCount;
        assert(Number.isInteger(nBeatsPerTactus), `nBeatsPerTactus must be an integer: ${nBeatsPerTactus}, ${measure.meter}`)

        // Scale factor to turn meter units (e.g., 8ths or 16ths) into Quarters
        const quartersPerBeat = 4 / den;


        const noteList: StructuredNote[] = []
        measure.bpPositions.forEach((pos) => {
            // Calculate rhythmic position within the measure in quarter notes
            // Formula: (Tactus Index + Fractional Tatum) * Beats/Tactus * Quarter/Beat
            const tatumOffset = pos.tatum / 24.0;
            const onsetInQuarters = (pos.tactus + tatumOffset) * nBeatsPerTactus * quartersPerBeat;

            // Update every note associated with this rhythmic position
            pos.beatpoints.forEach((bp) => {
                const dur = bp.duration ? bp.duration : 0.5 // default 0.5 tactus
                const durationInQuarters = dur * nBeatsPerTactus * quartersPerBeat
                const handId = bp.midiPtr.handType! == 'treble' ? 1 : 2
                // console.debug("offlinefix: ", bp.isOnline, !!!bp.isOnline)
                const newNote: StructuredNote = {
                    id: getMidiID(bp.midiPtr),
                    pitch: bp.midiPtr.pitch,
                    duration: durationInQuarters,
                    onset: onsetInQuarters,
                    staff: handId,
                    voice: 1,
                    measure: measureIdx + 1,
                    offlineFix: !!!bp.isOnline
                }
                noteList.push(newNote)
            });
        });
        m.notes = noteList
        measures.push(m)
    });
    return measures
}


/**
 * Debug function to sanity check the generated measures before mixing it with score rendering
 * @param measures 
 * @returns 
 */
export function measureToNoteArr(measures: Measure[]): any[][] {
    const noteArr: any[][] = [];
    let idx = 0
    for (const measure of measures) {
        const [num, den] = measure.timeSignature;

        // Calculate how many quarter notes fit in one measure
        // e.g., 4/4 = 4 quarters; 3/4 = 3 quarters; 6/8 = 3 quarters (6 * 0.5)
        const nQuarterPerMeasure = num * (4 / den);

        for (const note of measure.notes) {
            const pitch = note.pitch;
            // Fallback to a default velocity (e.g., 64) if midiEvent isn't present
            const velocity = note.midiEvent ? note.midiEvent.velocity : 64;

            // Onset relative to measure start (0.0 to 1.0+)
            const onsetPercent = note.onset / nQuarterPerMeasure;

            // Offset calculation (can exceed 1.0 if the note sustains into the next measure)
            const offsetPercent = (note.onset + note.duration) / nQuarterPerMeasure;

            noteArr.push([
                pitch,
                velocity,
                num,
                den,
                onsetPercent,
                offsetPercent,
                idx,
            ]);
        }
        idx += 1
    }

    return noteArr;
}

export function measureToScoreState(measures: Measure[]): ScoreState {
    return {
        measures: JSON.parse(JSON.stringify(measures))
    };
}