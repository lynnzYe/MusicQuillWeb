/**
 * @author: Lynn Ye (created 2026/4/1)
 * @abstract Post process offline beat phase tracker outputs
 * 
 * Current Offline Interpolator relies a lot on heuristics!
 * 
 * Example failure cases and how to tune them:
 * 1. rolled chords (sometimes rolled chord from the next downbeat can have earliest onset before its previous note)
 *  - tune SEARCH_WINDOW (too large value will group beatpoints further away together at fast tempo, too small value will fail to consider rolled chords)
 */



import { assert } from 'console';
import { RawMidiEvent } from '../types/types';

const TIME_GAP_LIMIT = 3000; // maximum IOI for consecutive grouping of same tactus/tatum pairs (larger than this value means two different groups)
const SEARCH_WINDOW = 50;   // look-ahead IOI for identical tactus/tatum

export interface BeatPoint { // For offline refinement
    timestamp: number; // MIDI clock
    tactus: number;    // 0, 1, 2, 3...
    tatum: number;     // Sub-division index
    isAnchor: boolean; // True if this was a "isDbtGuide" or a high-confidence downbeat
    midiPtr: RawMidiEvent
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

}


const getMedian = (arr: number[], fallback = 0) => {
    if (arr.length === 0) return fallback; // Fallback 120bpm
    const s = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);

    return s.length % 2 !== 0
        ? s[mid]
        : (s[mid - 1] + s[mid]) / 2;
};

/**
 * Input beat phase can be out of order if naively sort by timestamp (e.g. rolled chords will have next downbeat earlier than prev beat)
 * @param beatPoints 
 * @param window 
 * @returns 
 */
function sortBeatPoints(beatPoints: BeatPoint[], window: number = SEARCH_WINDOW): BeatPoint[] {
    return [...beatPoints].sort((a, b) => {
        const timeDiff = a.timestamp - b.timestamp;

        // If the notes are far apart in time, the physical arrival 
        // time is the only thing that matters.
        if (Math.abs(timeDiff) > window) {
            return timeDiff;
        }

        // Within the search window, prioritize the logical musical grid
        if (a.tactus !== b.tactus) {
            return a.tactus - b.tactus;
        }
        if (a.tatum !== b.tatum) {
            return a.tatum - b.tatum;
        }

        // If even the grid is the same, fall back to timestamp
        return timeDiff;
    });
}

export function createBeatPoints(midiSeq: RawMidiEvent[], beatPhase: number[][]): BeatPoint[] {
    if (beatPhase.length != midiSeq.length) {
        console.error("createBeatPoints: midiSeq and beatPhase length mismatch!", midiSeq, beatPhase)
        return []
    }
    midiSeq = midiSeq.sort((a, b) => a.timestamp - b.timestamp); // Make sure it is always sorted
    const currBpEvents: BeatPoint[] = midiSeq.map((mid, i) => {
        const [tactus, tatum] = beatPhase[i];
        return {
            timestamp: mid.timestamp,
            tactus: tactus,
            tatum: tatum,
            isAnchor: !!mid.isDbtGuide, // null converted to false
            midiPtr: mid
        };
    });
    return currBpEvents
}

/**
 * Group adjacent beatPoints into a single beat stamp called `BpPos`
 * @param beatPoints 
 * @returns 
 */
export function computeBpPosFromBeatPoints(beatPoints: BeatPoint[]): BpPos[] {
    // Ensure chronological order for the sliding window
    const sortedBps = sortBeatPoints(beatPoints);
    const bpPositions: BpPos[] = [];

    let i = 0;
    while (i < sortedBps.length) {
        const currentBp = sortedBps[i];
        const group: BeatPoint[] = [currentBp];

        // --- 1. Grouping Logic ---
        // Look ahead to find BeatPoints with same tactus/tatum within the search window
        let j = i + 1;
        while (j < sortedBps.length) {
            const nextBp = sortedBps[j];
            const timeDiff = Math.abs(nextBp.timestamp - sortedBps[j - 1].timestamp);

            // Break if the notes are too far apart (Heuristic 1)
            if (timeDiff > TIME_GAP_LIMIT) break;

            // Check if it's the same logical grid position (Heuristic 2)
            const isSamePosition = nextBp.tactus === currentBp.tactus &&
                nextBp.tatum === currentBp.tatum;

            // Total time distance from the start of the group (Search Window)

            if (isSamePosition) {
                group.push(nextBp);
                j++;
            } else {
                // If it's a different tactus/tatum OR outside 500ms, 
                // it belongs to a different BpPos group.
                break;
            }
        }

        // --- 2. Calculate Median Timestamp ---
        const medianTimestamp = getMedian(group.map(bp => bp.timestamp))

        // Create the BpPos
        bpPositions.push({
            tactus: currentBp.tactus,
            tatum: currentBp.tatum,
            beatpoints: group,
            timestamp: medianTimestamp,
            isAnchor: group.some(e => e.isAnchor)
        });

        // Move pointer to the start of the next group
        i = j;
    }

    return bpPositions
}

/**
 * Given list of beat stamps (BpPos), we want to know the boundaries of each measure & its meter
 * @param bpPositions 
 * @returns 
 */
export function sliceIntoMeasures(bpPositions: BpPos[]): BpMeasure[] {
    if (bpPositions.length === 0) return [];

    // 1. Pre-calculate global median milliseconds per beat (msPB) for stability in sparse sections
    const beatGaps: number[] = [];
    const anchors = bpPositions.filter(p => p.tatum === 0); // Compute tempo estimate on the tactus level

    for (let i = 1; i < anchors.length; i++) {
        const prev = anchors[i - 1];
        const curr = anchors[i];
        // Only calculate within the same measure to avoid resets
        // and only use notes that fall exactly on a tactus (tatum 0)
        if (curr.tactus > prev.tactus && curr.tatum === 0 && prev.tatum === 0) {
            const numBeats = curr.tactus - prev.tactus;
            const msPB = (curr.timestamp - prev.timestamp) / numBeats;
            beatGaps.push(msPB);
        }
        // console.debug(prev.tactus, prev.tatum, curr.tactus, curr.tatum)
    }

    const measures: BpMeasure[] = [];
    let currentMeasurePos: BpPos[] = [];
    if (beatGaps.length == 0) {
        console.warn("Did not find appropriate tactus-level anchors for tempo reference! This should not happen. Setting Ms/beat to 1000ms and will have severe implications.")
    }
    const globalMsPB = getMedian(beatGaps, 1000); // default 60 bpm
    // console.debug("Ms per tactus:", globalMsPB)

    // 2. Slice and Infer Meter (assume clean sorted beat positions -> next.tactus < curr.tactus always mean a new measure started)
    // console.debug("Bp:", bpPositions)
    for (let i = 0; i < bpPositions.length; i++) {
        const curr = bpPositions[i];
        const next = bpPositions[i + 1];
        currentMeasurePos.push(curr);

        const isLastInMeasure = !next || next.tactus < curr.tactus; // This is a strict less-than relationship!!!!!
        if (isLastInMeasure) {
            let inferredUpper = curr.tactus + 1; // TS numerator cannot be smaller than the predicted tactus
            if (next) {
                // How much time is left after the last note until the next measure starts?
                // We normalize the current note to its "ideal" integer beat timestamp
                // to prevent tatum offsets from bloating the gap.
                const currTactusBaseTime = curr.timestamp - (curr.tatum > 0 ? (curr.tatum / 24) * globalMsPB : 0);
                const gapTime = next.timestamp - currTactusBaseTime;

                // Beats in gap = round(Time / msPB). 
                // e.g. If last note is at tactus 2 and next downbeat is 2.1s away @ 60bpm,
                // beatsInGap is 2. Total beats = 2 (curr tactus) + 2 (gap) = 4.
                const beatsInGap = Math.round(gapTime / globalMsPB);
                inferredUpper = Math.max(curr.tactus + 1, beatsInGap);
            } else {
                // Assume no time signature change
                inferredUpper = measures.at(-1).meter[0]
            }

            measures.push({
                bpPositions: [...currentMeasurePos],
                meter: [inferredUpper, 4] // 4 denominator is a place holder. can change later based on tatum distribution
            });
            currentMeasurePos = [];
        }
    }
    return measures
}

/**
 * Determine if it's simple or compound meter for each measure
 * - All grouped measures assumed to have denominator = 4, numerator in {1, 2, 3, 4, 5}
 * @param measures 
 * @returns 
 */
export function refineMeter(measures: BpMeasure[]): BpMeasure[] {
    // 1. Group contiguous measures with the same numerator
    const groups: BpMeasure[][] = [];
    if (measures.length === 0) return [];

    let currentGroup: BpMeasure[] = [measures[0]];
    for (let i = 1; i < measures.length; i++) {
        if (measures[i].meter[0] === measures[i - 1].meter[0]) {
            currentGroup.push(measures[i]);
        } else {
            groups.push(currentGroup);
            currentGroup = [measures[i]];
        }
    }
    groups.push(currentGroup);

    // 2. Process each group to decide simple vs compound
    return groups.flatMap(group => {
        let simpleVotes = 0;
        let compoundVotes = 0;

        group.forEach(measure => {
            measure.bpPositions.forEach(pos => {
                const t = pos.tatum;
                if (t === 0) return; // Downbeat is neutral

                // Heuristic: Check for multiples of 8 (compound) vs 6 (simple)
                // Note: 24 is the LCM, so 12 is shared. We look for the 'uniquely' identifying ones.
                const isCompoundAligned = (t % 8 === 0);  // This can fail when mostly syncopations - 2 bins a unit (24/3=8/2=4/2=2)
                const isSimpleAligned = (t % 3 === 0 && t != 12); // the crucial difference from compound meter - 3 bins a unit (24/2=12/2=6/2=3)

                if (isCompoundAligned && !isSimpleAligned) compoundVotes += 3; // TOOD @Bmois this weight is tunable (2 slots for compound)
                if (isSimpleAligned && !isCompoundAligned) simpleVotes += 1; // Compound hit rarer than simple hit (6 slots for simple)
            });
        });

        const isCompound = compoundVotes > simpleVotes;

        // 3. Re-map the meter based on the vote
        return group.map(m => {
            const beatCount = m.meter[0];
            if (isCompound) {
                // e.g., 2 beats -> 6/8, 3 beats -> 9/8, 4 beats -> 12/8
                return { ...m, meter: [beatCount * 3, 8] }; // Turns out that we will only have n/4 or n/8 meter
            } else {
                // Keep as /4
                return { ...m, meter: [beatCount, 4] };
            }
        });
    });
}

export function groupMeasures(measures: BpMeasure[]): BpMeasure[][] {
    const segments: BpMeasure[][] = [];
    if (measures.length === 0) return [];

    let currentSegment: BpMeasure[] = [measures[0]];
    for (let i = 1; i < measures.length; i++) {
        const prevMeter = measures[i - 1].meter;
        const currMeter = measures[i].meter;
        // Compare [numerator, denominator]
        if (prevMeter[0] === currMeter[0] && prevMeter[1] === currMeter[1]) {
            currentSegment.push(measures[i]);
        } else {
            segments.push(currentSegment);
            currentSegment = [measures[i]];
        }
    }
    segments.push(currentSegment);
    return segments
}

export function accumulateSegmentPhase(segment: BpMeasure[]): BpMeasure[] {
    const beatsPerMeasure = segment[0].meter[0];

    // Flatten all BpPos in this segment for easier index calculation
    const allPos = segment.flatMap(m => m.bpPositions);
    if (allPos.length === 0) return segment;

    // 1. Find the first "Anchor" or first downbeat (tactus 0) to use as our zero-point
    let anchorIdx = allPos.findIndex(p => p.beatpoints.some(bp => bp.isAnchor));
    // if (anchorIdx != -1) {
    //     console.debug("Found anchor point", anchorIdx)
    // }

    // Fallback: If no explicit anchor, find the first tactus 0
    if (anchorIdx === -1) {
        anchorIdx = allPos.findIndex(p => p.tactus === 0);
    }

    //////
    /// TODO @Bmois: how to use anchor correctly for downbeat maybe yes, use anchor as the first downbeat.
    //////

    // Final Fallback: Just use the very first note
    if (anchorIdx === -1) anchorIdx = 0;

    const globalIndices = new Array(allPos.length);
    globalIndices[anchorIdx] = 0;

    // 2. Walk Forward from anchor
    for (let i = anchorIdx + 1; i < allPos.length; i++) {
        const prev = allPos[i - 1];
        const curr = allPos[i];
        const dist = calculateTactusDistance(prev.tactus, curr.tactus, beatsPerMeasure);
        // console.debug("tactus dist:", dist, prev.tactus, curr.tactus)
        globalIndices[i] = globalIndices[i - 1] + dist;
    }

    // 3. Walk Backward from anchor
    for (let i = anchorIdx - 1; i >= 0; i--) {
        const next = allPos[i + 1];
        const curr = allPos[i];
        // Distance is negative when walking backwards
        const dist = calculateTactusDistance(curr.tactus, next.tactus, beatsPerMeasure);
        globalIndices[i] = globalIndices[i + 1] - dist;
    }
    // console.debug("Global indices", globalIndices)

    // 4. Update the _global tactus in the original structure
    let posPtr = 0;
    return segment.map(measure => ({
        ...measure,
        bpPositions: measure.bpPositions.map(pos => {
            const newPos = { ...pos, _globalTactus: globalIndices[posPtr] };
            posPtr++;
            return newPos;
        })
    }));
}

/**
 * Calculate the number of beats elapsed in between two consecutive (different) tactus (from beatPos)
 * - assumes prev and curr at adjacent or same measure, i.e. no empty measure! else this function will fail
 * @param prev 
 * @param curr 
 * @param beatsPerMeasure 
 * @returns 
 */
function calculateTactusDistance(prev: number, curr: number, beatsPerMeasure: number): number {
    assert(prev < beatsPerMeasure)
    assert(curr < beatsPerMeasure)
    if (prev == curr) { return 0 }
    if (curr > prev) {
        return curr - prev; // same measure: curr - prev, cross measure: nMeasure + curr - prev
    } else {
        // Crossed at least one measure boundary
        const prevBeatResid = beatsPerMeasure - prev
        // e.g. 4/4: prev 2, curr 1 -> (4 - 2) + 1 = 3 beats
        return (beatsPerMeasure - prev) + curr;
    }
}

/**
 * Given measures grouped by meters, accumulate global tactus index for uniform phase shift if applicable
 * @param measures 
 * @returns 
 */
export function globalTactusToRestructuredMeasure(groups: BpMeasure[][]): BpMeasure[] {
    if (groups.length === 0) return [];

    const result: BpMeasure[] = [];

    groups.forEach((group, groupIdx) => {
        if (group.length === 0) return;

        const meter = group[0].meter;
        const beatsPerMeasure = meter[0];
        const allPos = group.flatMap(m => m.bpPositions);
        if (allPos[0]._globalTactus == null) {
            console.error("globalTactusToRestructuredMeasure but _globalTactus is empty! cannot calibrate")
        }

        // Sort by global tactus just in case
        allPos.sort((a, b) => (a._globalTactus ?? 0) - (b._globalTactus ?? 0));

        let currentMeasurePos: BpPos[] = [];

        // Find the "logical start" of the first measure in this group
        // This handles cases where the first note is not at the start of a bar
        let firstTactus = allPos[0]._globalTactus ?? 0;
        let currentBarStart = Math.floor(firstTactus / beatsPerMeasure) * beatsPerMeasure;
        // console.debug("First Tactus:", firstTactus, currentBarStart)

        for (let i = 0; i < allPos.length; i++) {
            const pos = allPos[i];
            const t = pos._globalTactus ?? 0;

            // If we've crossed into a new bar boundary
            if (t >= currentBarStart + beatsPerMeasure) {
                if (currentMeasurePos.length > 0) {
                    result.push({
                        bpPositions: currentMeasurePos,
                        meter: [...meter]
                    });
                }
                currentMeasurePos = [];
                // Slide the bar window forward
                currentBarStart = Math.floor(t / beatsPerMeasure) * beatsPerMeasure;
            }

            // Update the local tactus to be 0-indexed for the new measure
            const localTactus = t - currentBarStart;
            currentMeasurePos.push({
                ...pos,
                tactus: localTactus
            });
        }

        // --- Handle the "Trailing Fragment" at the end of the group ---
        if (currentMeasurePos.length > 0) {
            const isLastGroup = groupIdx === groups.length - 1;

            if (!isLastGroup) {
                // There is a subsequent meter change.
                // We must adjust the meter of this fragment measure.
                const actualBeats = currentMeasurePos[currentMeasurePos.length - 1].tactus + 1;

                console.info(`Meter change shift detected. Adjusting fragment measure to ${actualBeats}/${meter[1]}`);

                result.push({
                    bpPositions: currentMeasurePos,
                    meter: [actualBeats, meter[1]]
                });
            } else {
                // If it's the very last measure of the song, 
                // it's okay to leave it with the original meter even if incomplete.
                result.push({
                    bpPositions: currentMeasurePos,
                    meter: [...meter]
                });
            }
        }
    });

    return result;
}



export function reconcileMeasures(prevMeasures: BpMeasure[], currMeasures: BpMeasure[]) {

}


/**
 * Provide a preliminary quantization from the prediction result (with meter info, beat phase sorted)
 * @param beatPoints 
 * @returns 
 */
export function precomputeBeatGrid(beatPoints: BeatPoint[]) {
    if (beatPoints.length == 0) return []
    const beatPosList = computeBpPosFromBeatPoints(beatPoints)
    let measures = refineMeter(sliceIntoMeasures(beatPosList))
    return measures
}


/**
 * Given refined measures, find anchor points and determine the optimal measure phase shift
 * 1. BpPos.isAnchor tells whether current BpPos is a downbeat or not
 * 2. When there's a meter change, prioritize the meter change so that phase after the meter change is not shifted (if no anchor points around that group)
 * @param measures 
 * @returns (segments of measures with the same meter)
 */
export function calibrateGlobalPhase(measures: BpMeasure[]): BpMeasure[][] {
    // 1. Group measures into segments of the same meter
    const segments = groupMeasures(measures)

    // 2. Process each segment
    const processedSegments = segments.map(segment => accumulateSegmentPhase(segment));
    return processedSegments;
    // return globalTactusToRestructuredMeasure(processedSegments)
}

/**
 * Denoise beat phase prediction and return a metrical grid with meter info
 * @param beatPoints 
 * @returns 
 */
export function computeBeatGridFromBeatPoints(beatPoints: BeatPoint[]) {
    const measures = precomputeBeatGrid(beatPoints)
}