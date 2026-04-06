/**
 * @author: Lynn Ye (created 2026/4/1)
 * @abstract Post process offline beat phase tracker outputs
 * 
 * [UPDATE Apr.3]
 * Very good. It seems that we do not need the offline interpolator any more.
 * Just stream BeatPhastTransformer with some past context.
 * 
 * ======================================================================================================================================================
 * 
 * Current Offline Interpolator relies a lot on heuristics!
 * 
 * Example failure cases and how to tune them:
 * 1. rolled chords (sometimes rolled chord from the next downbeat can have earliest onset before its previous note)
 *  - tune SEARCH_WINDOW (too large value will group beatpoints further away together at fast tempo, too small value will fail to consider rolled chords)
 * 
 * 
 *************
 * Algorithm *
 *************
 * Key Concepts:
 * - BeatPoint objects are inherently noisy and unordered. (e.g. rolled chord)
 * - BpPos objects are coherent and ordered (but can contain phase error)
 *   - Computing BpPos phase error is non-trivial as we need to know each BpPos's meter (period)
 * - BpMeasures contain grouped BpPos objects with interpolated meter
 *   - This is ready to be converted to SturcturedNotes 
 * 
 * Offline mbt runs intermittently and outputs segments of partially overlapped beatpoints (possibly out of phase from each other) 
 * - We need to merge them together each time and correct phase problem.
 * - This can only be done after obtaining BpMeasures
 */


import { RawMidiEvent, BeatPoint, BpMeasure, BpPos } from '../types/types';
import { assert } from '../util/util'

const TIME_GAP_LIMIT = 3000; // maximum IOI for consecutive grouping of same tactus/tatum pairs (larger than this value means two different groups)
const SEARCH_WINDOW = 150;   // look-ahead IOI for identical tactus/tatum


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
function sortBeatPoints(beatPoints: BeatPoint[], window: number = SEARCH_WINDOW, maxTactus = 4): BeatPoint[] {
    return [...beatPoints].sort((a, b) => {
        const timeDiff = a.timestamp - b.timestamp;

        // If the notes are far apart in time, the physical arrival 
        // time is the only thing that matters.
        if (Math.abs(timeDiff) > window) {
            return timeDiff;
        }

        // Within the search window, prioritize the logical musical grid
        if (a.tactus !== b.tactus) {
            // calculate how many tactus have passed to travel from a to b. 
            // If it is larger than 2, it does not make sense ->  60000/150 = 400 BPM!
            // # As a safety guard, we consider jumps >= 3 - usually the case for 4/4 out of order
            // # E.g. if the meter is 3/4 but we passed in 4/4 -> (2,0) and (0,0) will result in diff = 2, despite only one tactus passed
            const diff = (b.tactus - a.tactus + maxTactus) % maxTactus;
            if (diff > 2) {
                return 1; // if maxTactus is 3, then -1%3 = 2 despite 2 -> 0 means only one tactus passed.
            } else {
                // Example: a=3, b=0 -> diff=(0-3 + n) % n. returns 0 or 1 for 4/4, 3/4. acceptable
                return -1;
            }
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
 * [old logic] - this is when we frustrated about how to reconcile two independent beat phase prediction results
 * Given list of beat stamps (BpPos), we want to know the boundaries of each measure & its meter
 * @deprecated
 * @param bpPositions 
 * @returns 
 */
export function sliceIntoMeasures(bpPositions: BpPos[]): BpMeasure[] {
    if (bpPositions.length === 0) return [];

    // 1. Pre-calculate global median milliseconds per beat (msPB) for stability in sparse sections
    const beatGaps: number[] = [];
    const tmpAnchors = bpPositions.filter(p => p.tatum === 0); // Compute tempo estimate on the tactus level

    for (let i = 1; i < tmpAnchors.length; i++) {
        const prev = tmpAnchors[i - 1];
        const curr = tmpAnchors[i];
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
    const globalMsPB = getMedian(beatGaps, 1000); // default 60 bpm - handle the case when there's a beat and no note-on events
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
                meter: [inferredUpper, 4], // 4 denominator is a place holder. can change later based on tatum distribution
                nTactus: inferredUpper,
            });
            currentMeasurePos = [];
        }
    }
    return measures
}

export function inferMeterType(bpPosList: BpPos[]): number {
    let simpleVotes = 0;
    let compoundVotes = 0;

    for (const pos of bpPosList) {
        const t = pos.tatum;
        if (t === 0) continue; // Downbeat is neutral

        // Heuristic: Check for multiples of 8 (compound) vs 6 (simple)
        // Note: 24 is the LCM, so 12 is shared. We look for the 'uniquely' identifying ones.
        const isCompoundAligned = (t % 8 === 0);  // This can fail when mostly syncopations - 2 bins a unit (24/3=8/2=4/2=2)
        const isSimpleAligned = (t % 3 === 0 && t != 12); // the crucial difference from compound meter - 3 bins a unit (24/2=12/2=6/2=3)

        if (isCompoundAligned && !isSimpleAligned) compoundVotes += 3; // TOOD @Bmois this weight is tunable (2 slots for compound)
        if (isSimpleAligned && !isCompoundAligned) simpleVotes += 1; // Compound hit rarer than simple hit (6 slots for simple)
    }
    const isCompound = compoundVotes > simpleVotes; // Prefer simple meter if draw
    if (isCompound) {
        return 8
    } else {
        return 4
    }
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
                        meter: [...meter],
                        nTactus: group[0].nTactus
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
                    meter: [actualBeats, meter[1]],
                    nTactus: actualBeats
                });
            } else {
                // If it's the very last measure of the song, 
                // it's okay to leave it with the original meter even if incomplete.
                result.push({
                    bpPositions: currentMeasurePos,
                    meter: [...meter],
                    nTactus: group[0].nTactus
                });
            }
        }
    });

    return result;
}


/**
 * Provide a preliminary quantization from the prediction result (with meter info, beat phase sorted)
 * @param beatPoints 
 * @returns 
 */
export function precomputeBeatGrid(beatPoints: BeatPoint[]) {
    if (beatPoints.length == 0) return []
    const beatPosList = computeBpPosFromBeatPoints(beatPoints)
    // console.debug("precompute measure, beatposlist:", beatPosList)
    // let measures = refineMeter(sliceIntoMeasures(beatPosList))
    const measures = sliceOfflineMeasures(beatPosList)
    return refineMeter(measures)
}


/**
 * Given refined measures, find anchor points and determine the optimal measure phase shift
 * 1. BpPos.isAnchor tells whether current BpPos is a downbeat or not
 * 2. When there's a meter change, prioritize the meter change so that phase after the meter change is not shifted (if no anchor points around that group)
 * @param measures 
 * @returns (segments of measures with the same meter)
 */
export function calibrateGlobalPhase(measures: BpMeasure[]): BpMeasure[] {
    // 1. Group measures into segments of the same meter
    const segments = groupMeasures(measures)

    // 2. Process each segment
    const processedSegments = segments.map(segment => accumulateSegmentPhase(segment));
    return globalTactusToRestructuredMeasure(processedSegments)
}



/*************************************************************************
 * V2 Impl. Algorithm design
 * 1. Take in the entire predicted beat points and new beat points. 
 * 2. Obtain BeatPos from both sides with a certain overlap percent.
 * 3. Reconcile phase mismatch for the region bounded by anchor points.
 * 4. Perform standard phase/meter inference for the rest of the two segments
 *************************************************************************/

/**
 * Main Entry for the V2 Algorithm.
 * @param past 
 * @param curr 
 */
function reconcileBeatPhasePrediction(past: BpPos[], curr: BpPos[]) {
    const [pastMatchIdx, currMatchEnd] = matchBpPos(past, curr)
    // past BpPos should be a reversible transformation of corrected measures to BeatPoints <-> bpPos
    const pastBpMeasures = calibrateGlobalPhase(refineMeter(sliceIntoMeasures(past))) // Work with calibrated clean measures
    // curr BpPos may be noisy and that's fine
    const currBpMeasures = calibrateGlobalPhase(refineMeter(sliceIntoMeasures(curr)))


    // Create mapping from BpPos to precomuted meter
    const pastPosToMeasure = new Map<BpPos, BpMeasure>();
    pastBpMeasures.forEach(m => {
        m.bpPositions.forEach(p => pastPosToMeasure.set(p, m));
    });

    const currPosToMeter = new Map<BpPos, BpMeasure>();
    currBpMeasures.forEach(m => {
        m.bpPositions.forEach(p => currPosToMeter.set(p, m));
    });

    const [leftAnchor, rightAnchor] = findNearestAnchors(pastPosToMeasure, currPosToMeter, past, curr, pastMatchIdx, currMatchEnd)

    // Reconcile phase conflict for BpPos in between two Anchor points - update BpPos tactus with phase correction.
    const reconciledBpPosList = reconcileAnchors(past, curr, pastPosToMeasure.get(leftAnchor.pos).nTactus, [pastMatchIdx, past.length - pastMatchIdx], leftAnchor, rightAnchor)
    const finalMeasure = refineMeter(sliceIntoMeasures(reconciledBpPosList))
    return finalMeasure
}

/**
 * Reconciles the phase between two anchors.
 * Logic:
 * 1. Calculate shift needed to align Past to Curr.
 * 2. If both are User anchors, we accept a "jump" (Rejection case).
 * 3. Otherwise, we propagate the "trusted" phase.
 */
function reconcileAnchors(
    past: BpPos[],
    curr: BpPos[],
    nTactus: number,  // All BpPos in this zone are guaranteed same meter / same nTactus 
    match: [number, number],
    leftAnchor: AnchorResult,
    rightAnchor: AnchorResult
): BpPos[] {
    const [pastMatchIdx, matchLen] = match;
    // TODO @Bmois maybe instead of nnotes, choose the nearst beatpoint with tatum=0 to avoid tatum-level phase difference

    // --- 1. Majority Vote for Phase Difference ---
    const diffVotes = new Map<number, number>();
    let tatumInconsistencyCount = 0;

    for (let i = 0; i < matchLen; i++) {
        const p = past[pastMatchIdx + i];
        const c = curr[i];

        // Sanity Check: Tatum should ideally be identical
        if (p.tatum !== c.tatum) {
            tatumInconsistencyCount++;
        }

        // Calculate modular diff: (New - Old + N) % N
        const diff = (c.tactus - p.tactus + nTactus) % nTactus;
        diffVotes.set(diff, (diffVotes.get(diff) || 0) + 1);
    }

    // Determine the "Winner" phase difference
    const phaseDiff = [...diffVotes.entries()]
        .sort((a, b) => b[1] - a[1])[0][0];

    // --- 2. Debugging Logs ---
    if (diffVotes.size > 1) {
        console.warn(`[Phase Conflict] Inconsistent tactus shifts found in overlap:`,
            Object.fromEntries(diffVotes));
    }
    if (tatumInconsistencyCount > 0) {
        console.warn(`[Tatum Conflict] ${tatumInconsistencyCount}/${matchLen} points in overlap have different tatum values.`);
    }

    // --- 3. Priority Logic ---
    // Both are User Anchors: Reject shift, accept the "jump"
    if (leftAnchor.type === 'user' && rightAnchor.type === 'user' && phaseDiff !== 0) {
        console.info("Conflict: Both sides have User Anchors. Preserving both as-is (Measure Jump).");
        return [...past.slice(0, pastMatchIdx), ...curr];
    }

    // Right is User: Shift Past to match New
    if (rightAnchor.type === 'user' && leftAnchor.type !== 'user') {
        if (phaseDiff !== 0) {
            console.info(`Prioritizing Right User Anchor: Shifting past by ${phaseDiff}`);
            for (let i = leftAnchor.index; i < pastMatchIdx; i++) {
                past[i].tactus = (past[i].tactus + phaseDiff) % nTactus;
            }
        }
        return [...past.slice(0, pastMatchIdx), ...curr];
    }

    // Left is User or Default: Shift New to match Past
    if (phaseDiff !== 0) {
        console.info(`Prioritizing Left context/Anchor: Shifting new sequence by -${phaseDiff}`);
        const negativeShift = (nTactus - phaseDiff) % nTactus;
        for (let i = 0; i < curr.length; i++) {
            curr[i].tactus = (curr[i].tactus + negativeShift) % nTactus;
        }
    }

    // Stitch: Past leading-up-to-overlap + New (which now aligns with past)
    return [...past.slice(0, pastMatchIdx), ...curr];
}
interface AnchorResult {
    index: number;
    pos: BpPos;
    type: 'user' | 'meter' | 'default';
}

/**
 * Find anchor points for conflict resolution
 * @returns past index for leftAnchor, curr idx for rightAnchor
 */
export function findNearestAnchors(
    pastPosToMeter: Map<BpPos, BpMeasure>,
    currPosToMeter: Map<BpPos, BpMeasure>,
    pastBpPos: BpPos[],
    currBpPos: BpPos[],
    matchPastIdx: number,
    matchCurrIdx: number
): AnchorResult[] {

    // 1. Create Map: BpPos -> Meter
    // This allows us to check for meter changes by looking at the parent measure's properties

    // 2. Find Left Anchor (Search backwards in PAST)
    let leftAnchor: AnchorResult = { index: 0, pos: pastBpPos[0], type: 'default' };

    for (let i = matchPastIdx; i >= 0; i--) {
        const p = pastBpPos[i];
        const currentMeter = pastPosToMeter.get(p).meter;
        const prevMeter = i > 0 ? pastPosToMeter.get(pastBpPos[i - 1]).meter : null;

        // Condition A: User-defined anchor
        const hasUserAnchor = p.beatpoints.some(bp => bp.isAnchor);

        // Condition B: Meter change (Start of a new meter segment)
        const isMeterChange = prevMeter && (
            currentMeter![0] !== prevMeter[0] ||
            currentMeter![1] !== prevMeter[1]
        );

        if (hasUserAnchor || isMeterChange) {
            leftAnchor = {
                index: i,
                pos: p,
                type: hasUserAnchor ? 'user' : 'meter'
            };
            break;
        }
    }

    // 3. Find Right Anchor (Search forwards in CURR)
    let rightAnchor: AnchorResult = {
        index: currBpPos.length - 1,
        pos: currBpPos[currBpPos.length - 1],
        type: 'default'
    };

    for (let i = matchCurrIdx; i < currBpPos.length; i++) {
        const c = currBpPos[i];
        const currentMeter = currPosToMeter.get(c).meter;
        const nextMeter = i < currBpPos.length - 1 ? currPosToMeter.get(currBpPos[i + 1]).meter : null;

        const hasUserAnchor = c.beatpoints.some(bp => bp.isAnchor);

        // Meter change detection for the Right (Next note starts a new meter)
        const isMeterChange = nextMeter && (
            currentMeter![0] !== nextMeter[0] ||
            currentMeter![1] !== nextMeter[1]
        );

        if (hasUserAnchor || isMeterChange) {
            rightAnchor = {
                index: i,
                pos: c,
                type: hasUserAnchor ? 'user' : 'meter'
            };
            break;
        }
    }

    return [leftAnchor, rightAnchor]
}

/**
 * Finds the overlapping indices between the existing history and the new model output.
 * @returns [startIdxPast, endIdxCurr] representing the bounds of the overlap.
 */
function matchBpPos(past: BpPos[], curr: BpPos[]): [number, number] | null {
    if (past.length === 0 || curr.length === 0) return null;

    // We search backwards from the end of 'past' to find the first note of 'curr'
    // but within a reasonable time window to avoid matching notes from 5 minutes ago.
    const firstCurr = curr[0];
    const SEARCH_THRESHOLD = 2000; // 2 seconds

    let pastMatchIdx = -1;
    for (let i = past.length - 1; i >= 0; i--) {
        const p = past[i];
        const timeDiff = Math.abs(p.timestamp - firstCurr.timestamp);

        // Match if: same time, same tatum
        if (timeDiff < 50 && p.tatum === firstCurr.tatum) {
            pastMatchIdx = i;
            break;
        }

        if (firstCurr.timestamp - p.timestamp > SEARCH_THRESHOLD) break;
    }

    if (pastMatchIdx === -1) {
        console.warn("matchBpPos but did not find a matching BpPos from the past")
        return null
    };

    // Verify the sequence forward to find how far the overlap goes
    let currMatchEnd = 0;
    while (
        pastMatchIdx + currMatchEnd < past.length &&
        currMatchEnd < curr.length
    ) {
        const p = past[pastMatchIdx + currMatchEnd];
        const c = curr[currMatchEnd];

        // If the model changed the tatum, the "Matching Engine" fails 
        // This triggers the "Rejection" case.
        if (p.tatum !== c.tatum || Math.abs(p.timestamp - c.timestamp) > 50) {
            console.debug("matchBpPos Triggered Rejection logic - tatum different!")
            break;
        }
        currMatchEnd++;
    }

    return [pastMatchIdx, currMatchEnd];
}

/**
 * Convert BeatPoints to clean measures
 * @param beatPoints 
 */
export function offlineBeatPointsToBPMeasures(beatPoints: BeatPoint[]): BpMeasure[] {
    // console.debug("Start offline beat points conversion", beatPoints)
    const measures = precomputeBeatGrid(beatPoints)

    // Below logic are legacy - when we need to reconcile independent beat phase predictions
    // const segments = groupMeasures(measures)
    // const processedSegments = segments.map(segment => accumulateSegmentPhase(segment)); // now only one anchor is used.
    // return globalTactusToRestructuredMeasure(processedSegments)
    return measures
}



//////////////////////////////////////////////
// Logic fo Transcription Engine Score update
//////////////////////////////////////////////

export function sliceOfflineMeasures(bpPositions: BpPos[]): BpMeasure[] {
    if (bpPositions.length === 0) return [];

    // 1. Pre-calculate global median milliseconds per beat (msPB) for stability in sparse sections
    const beatGaps: number[] = [];
    const tmpAnchors = bpPositions.filter(p => p.tatum === 0); // Compute tempo estimate on the tactus level

    for (let i = 1; i < tmpAnchors.length; i++) {
        const prev = tmpAnchors[i - 1];
        const curr = tmpAnchors[i];
        // Only calculate within the same measure to avoid resets
        // And assume stable tempo on the tactus level (ignore tatum level)
        if (curr.tactus > prev.tactus && curr.tatum === 0 && prev.tatum === 0) {
            const numBeats = curr.tactus - prev.tactus;
            const msPB = (curr.timestamp - prev.timestamp) / numBeats;
            beatGaps.push(msPB);
        }
        // console.debug(prev.tactus, prev.tatum, curr.tactus, curr.tatum)
    }
    if (beatGaps.length == 0) {
        console.warn("Did not find appropriate tactus-level anchors for tempo reference! This should not happen. Setting Ms/beat to 1000ms and will have severe implications.")
    }

    const globalMsPB = getMedian(beatGaps, 1000);

    // --- 2. Group into Measures ---
    // A new measure starts whenever tactus resets (next.tactus < curr.tactus)
    const measureGroups: BpPos[][] = [];
    let currentGroup: BpPos[] = [];

    for (let i = 0; i < bpPositions.length; i++) {
        const curr = bpPositions[i];
        const next = bpPositions[i + 1];
        currentGroup.push(curr);

        if (!next || next.tactus < curr.tactus) {
            measureGroups.push(currentGroup);
            currentGroup = [];
        }
    }

    // --- 3. Infer Meter and Construct BpMeasures ---
    const measures: BpMeasure[] = [];

    for (let i = 0; i < measureGroups.length; i++) {
        const currentPosList = measureGroups[i];
        const nextMeasureList = measureGroups[i + 1];

        const maxTactusInMeasure = Math.max(...currentPosList.map(p => p.tactus));
        let inferredNTactus: number;

        if (nextMeasureList) {
            // Measure duration = Start of Next Measure - Start of Current Measure
            const measureDuration = nextMeasureList[0].timestamp - currentPosList[0].timestamp;

            // Raw estimate: how many beats fit in that duration?
            const estimatedBeats = Math.round(measureDuration / globalMsPB);

            // Constraint: nTactus must be at least (maxTactus + 1)
            inferredNTactus = Math.max(maxTactusInMeasure + 1, estimatedBeats);
        } else {
            // Last measure: use the meter of the previous measure, 
            // or fall back to maxTactus + 1 if it's the only measure.
            inferredNTactus = measures.length > 0
                ? measures[measures.length - 1].nTactus
                : maxTactusInMeasure + 1;
        }

        measures.push({
            bpPositions: currentPosList,
            meter: [inferredNTactus, 4], // 4 as placeholder denominator
            nTactus: inferredNTactus,
            _isOnline: false
        });
    }

    return measures;
}