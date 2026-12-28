import { BeatPoint, BpMeasure, Measure, ScoreState, StructuredNote } from "../types/types";
import { assert, getMidiID, METER_TO_TACTUS, ONLINE_METER_TO_TACTUS } from "../util/util";
import { offlineBeatPointsToBPMeasures } from "./OfflineInterpolator";
import { onlineBeatPointsToBPMeasures } from "./OnlineInterpolator";

const GAP_THRESHOLD = 0.25; // rest that has <= this gap will be removed.

export function beatPointsToMeasure(beatPoints: BeatPoint[]): BpMeasure[] {
    if (beatPoints.length == 0) { return [] }

    // 1. divide beatpoints into online and offline beat points
    const onlinePoints = beatPoints.filter(bp => bp.isOnline === true);
    const offlinePoints = beatPoints.filter(bp => !bp.isOnline);

    const onlineMeasures = onlineBeatPointsToBPMeasures(onlinePoints) // TODO @Bmois add cc guidance parsing here
    const offlineMeasures = offlineBeatPointsToBPMeasures(offlinePoints)

    return [...offlineMeasures, ...onlineMeasures] // Offline should precede as this is the old beat points
}

export function bpMeasureToScoreMeasures(bpMeasures: BpMeasure[], keySig: number = 0): Measure[] {
    if (bpMeasures.length == 0) { return [] }
    const measures: Measure[] = []

    bpMeasures.forEach((measure, measureIdx) => {
        const [num, den] = measure.meter;
        const m: Measure = {
            timeSignature: measure.meter,
            number: measureIdx + 1,
            keySignature: keySig,
            notes: []
        };

        const measureTotalQuarters = num * (4 / den);
        let tactusCount = METER_TO_TACTUS[den]?.[num] ?? 1;
        if (!!measure._isOnline) {
            tactusCount = ONLINE_METER_TO_TACTUS[den]?.[num] ?? 1;
        }
        const nBeatsPerTactus = num / tactusCount;
        const quartersPerBeat = 4 / den;

        let noteList: StructuredNote[] = []

        // 1. Initial creation of notes
        measure.bpPositions.forEach((pos) => {
            const tatumOffset = pos.tatum / 24.0;
            const onsetInQuarters = (pos.tactus + tatumOffset) * nBeatsPerTactus * quartersPerBeat;

            pos.beatpoints.forEach((bp) => {
                const dur = bp.duration ? bp.duration : 0.5;
                let durationInQuarters = dur * nBeatsPerTactus * quartersPerBeat;

                const newNote: StructuredNote = {
                    id: getMidiID(bp.midiPtr),
                    pitch: bp.midiPtr.pitch,
                    duration: durationInQuarters,
                    onset: onsetInQuarters,
                    staff: bp.midiPtr.handType === 'treble' ? 1 : 2,
                    voice: 1,
                    measure: measureIdx + 1,
                    offlineFix: !bp.isOnline,
                    midiEvent: bp.midiPtr
                };
                noteList.push(newNote);
            });
        });

        // 2. Sort by onset to ensure look-ahead works chronologically
        noteList.sort((a, b) => a.onset - b.onset);

        // 3. Duration Truncation and Extension Logic
        for (let i = 0; i < noteList.length; i++) {
            const currentNote = noteList[i];
            // If duration updated, use that. Else apply the heuristic below: extend till next note onset - assume a held note because dur not updated yet.
            const hasOriginalDuration = currentNote.duration > 0 && currentNote.midiEvent?.offTimeStamp !== undefined;

            // Default boundary is the end of the measure
            let nextOnsetInStaff = measureTotalQuarters;

            // Search for the NEXT unique rhythmic onset for the same staff
            for (let j = i + 1; j < noteList.length; j++) {
                const nextNote = noteList[j];

                // Same onset = same chord. We don't truncate against notes in the same chord.
                if (nextNote.onset <= currentNote.onset + 0.001) {
                    continue; // Here, onset is the quantized metrical position and is thus precise!
                }

                // Find the next onset in the same staff to determine the gap
                if (nextNote.staff === currentNote.staff) {
                    nextOnsetInStaff = nextNote.onset;
                    break;
                }
            }

            const maxAllowedDuration = Math.max(0.125, nextOnsetInStaff - currentNote.onset);

            if (!hasOriginalDuration) {
                /** * HEURISTIC: No duration info yet. 
                 * Extend the note to the next onset or measure end.
                 */
                currentNote.duration = maxAllowedDuration;
            } else {
                /** * CLIPPING: We have duration info. 
                 * Ensure it doesn't overlap the next note in the same staff.
                 */
                const gap = nextOnsetInStaff - (currentNote.onset + currentNote.duration);
                if (gap > 0 && gap <= GAP_THRESHOLD) {
                    // "Snap" to next note to eliminate the small rest
                    currentNote.duration = maxAllowedDuration;
                } else if (currentNote.duration > maxAllowedDuration) {
                    // Standard clipping if it actually overlaps
                    currentNote.duration = maxAllowedDuration;
                }
            }
        }

        m.notes = noteList;
        measures.push(m);
    });
    return measures;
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

            noteArr.push([pitch, velocity, num, den, onsetPercent, offsetPercent, idx,]);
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