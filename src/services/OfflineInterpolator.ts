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
const TACTUS_MAX_GAP_LIMIT = 2000;
const TACTUS_MIN_GAP_LIMIT = 200;

const getMedian = (arr: number[], fallback = 0) => {
    if (arr.length === 0) return fallback; // Fallback 120bpm
    const s = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);

    return s.length % 2 !== 0
        ? s[mid]
        : (s[mid - 1] + s[mid]) / 2;
};

function rotateRight(arr: any[], start: number, end: number): void {
    const target = arr[end];
    for (let k = end; k > start; k--) {
        arr[k] = arr[k - 1];
    }
    arr[start] = target;
}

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

/**@deprecated */
export function createBeatPoints(midiSeq: RawMidiEvent[], beatPhase: number[][]): BeatPoint[] {
    console.warn("Deprecated function do not use")
    if (beatPhase.length != midiSeq.length) {
        console.error("createBeatPoints: midiSeq and beatPhase length mismatch!", midiSeq, beatPhase)
        return []
    }
    midiSeq = midiSeq.sort((a, b) => a.timestamp - b.timestamp); // Make sure it is always sorted
    const currBpEvents: BeatPoint[] = midiSeq.map((mid, i) => {
        const [tactus, tatum] = beatPhase[i];
        return {
            id: null,
            timestamp: mid.timestamp,
            tactus: tactus,
            tatum: tatum,
            isAnchor: !!mid.isDbtGuide, // null converted to false
            midiPtr: mid
        };
    });
    return currBpEvents
}

export function sortBeatPointsByRotation(
    bps: BeatPoint[],
    nLookahead: number = 10,
    timeWindow: number = 200
): BeatPoint[] {
    let i = 0;
    const n = bps.length;

    while (i < n - 1) {
        const curr = bps[i];
        const nxt = bps[i + 1];

        // Is the current next note a "drop" - earlier beat point, implies measure reset?
        const nxtIsDrop = (nxt.tactus < curr.tactus) ||
            (nxt.tactus === curr.tactus && nxt.tatum < curr.tatum);

        let foundIdx = -1;
        const searchLimit = Math.min(i + 2 + nLookahead, n);

        for (let j = i + 2; j < searchLimit; j++) {
            const cand = bps[j];

            if (cand.timestamp - curr.timestamp > timeWindow) {
                break;
            }

            // Rule 1: Candidate must be a valid musical successor to 'curr'
            const isValidSuccessor = (cand.tactus > curr.tactus) ||
                (cand.tactus === curr.tactus && cand.tatum >= curr.tatum);

            if (isValidSuccessor) {
                // Rule 2: Is it "Better" than our current 'nxt'?
                if (nxtIsDrop) {
                    // If next is a drop, any valid successor is better than a drop.
                    foundIdx = j;
                    break;
                } else {
                    // If next is NOT a drop, only pull candidate if it is strictly earlier than nxt
                    const isBetterThanNxt = (cand.tactus < nxt.tactus) ||
                        (cand.tactus === nxt.tactus && cand.tatum < nxt.tatum);
                    if (isBetterThanNxt) {
                        foundIdx = j;
                        break;
                    }
                }
            }
        }

        if (foundIdx !== -1) {
            rotateRight(bps, i + 1, foundIdx);
            // Re-check this index to see if another note needs to be pulled in (Python's 'continue')
            continue;
        }

        i++;
    }
    return bps;
}

export function sortBeatPointsByMetricalDistance(
    bps: BeatPoint[],
    timeWindow = 0.150
): BeatPoint[] {

    let i = 0
    const n = bps.length

    while (i < n - 1) {
        const curr = bps[i]

        // 1. Find all candidates within the time window
        const candidates: { idx: number, bp: BeatPoint }[] = []

        for (let j = i + 1; j < n; j++) {
            const dist = bps[j].timestamp - curr.timestamp
            if (dist < 0) continue
            if (dist > timeWindow) break
            candidates.push({ idx: j, bp: bps[j] })
        }

        if (candidates.length === 0) {
            i++
            continue
        }

        // 2. Score function (same logic as Python)
        function metricalScore(cp: BeatPoint): [number, number, number, number] {

            const isAfter =
                (cp.tactus > curr.tactus ||
                    (cp.tactus === curr.tactus && cp.tatum >= curr.tatum))
                    ? 0 : 1

            return [isAfter, cp.tactus, cp.tatum, cp.timestamp]
        }

        // Find best candidate
        let bestIdx = 0
        let bestScore = metricalScore(candidates[0].bp)

        for (let k = 1; k < candidates.length; k++) {
            const score = metricalScore(candidates[k].bp)

            if (compareTuple(score, bestScore) < 0) {
                bestScore = score
                bestIdx = k
            }
        }

        const actualIdx = candidates[bestIdx].idx

        // 3. Rotate if needed
        if (actualIdx !== i + 1) {
            rotateRight(bps, i + 1, actualIdx)
            continue
        }

        i++
    }

    return bps
}

function compareTuple(a: number[], b: number[]) {
    for (let i = 0; i < a.length; i++) {
        if (a[i] < b[i]) return -1
        if (a[i] > b[i]) return 1
    }
    return 0
}


function repairTactusCollapse(sortedBps: BeatPoint[], tactusPerMeasure = 4): BeatPoint[] {
    if (sortedBps.length === 0) return [];

    // Map over to create a shallow copy (equivalent to Python's copy.copy in this context)
    const repaired = sortedBps.map(bp => ({ ...bp }));
    let runningOffset = 0;

    for (let i = 1; i < repaired.length; i++) {
        const rawPrev = sortedBps[i - 1]; // Use original for comparison
        const rawCurr = sortedBps[i];

        const timeDiff = rawCurr.timestamp - rawPrev.timestamp;
        const isTatumReset = (rawCurr.tatum < rawPrev.tatum) ||
            (rawCurr.tatum === rawPrev.tatum && timeDiff > TACTUS_MIN_GAP_LIMIT && timeDiff < TACTUS_MAX_GAP_LIMIT);

        if (isTatumReset) {
            if (rawCurr.tactus === rawPrev.tactus) {
                runningOffset = (runningOffset + 1) % tactusPerMeasure;
            } else {
                runningOffset = 0;
            }
        }

        if (runningOffset !== 0) {
            repaired[i].tactus = (rawCurr.tactus + runningOffset) % tactusPerMeasure;
        }
    }

    return repaired;
}

export function computeBpPos(beatPoints: BeatPoint[]): BpPos[] {
    // 1. Sort by Rotation Heuristic
    let processedBps = sortBeatPointsByRotation([...beatPoints]);
    // let processedBps = sortBeatPointsByMetricalDistance([...beatPoints]);

    // 2. Repair Tactus Collapse
    processedBps = repairTactusCollapse(processedBps);

    const bpPositions: BpPos[] = [];
    let i = 0;
    while (i < processedBps.length) {
        const currentBp = processedBps[i];
        const group: BeatPoint[] = [currentBp];

        let j = i + 1;
        while (j < processedBps.length) {
            const nextBp = processedBps[j];
            const timeGap = Math.abs(nextBp.timestamp - processedBps[j - 1].timestamp);

            if (timeGap > TACTUS_MAX_GAP_LIMIT) break;

            const isSamePos = nextBp.tactus === currentBp.tactus &&
                nextBp.tatum === currentBp.tatum;

            if (isSamePos) {
                group.push(nextBp);
                j++;
            } else {
                break;
            }
        }

        // Calculate median timestamp
        const timestamps = group.map(bp => bp.timestamp).sort((a, b) => a - b);
        const mid = Math.floor(timestamps.length / 2);
        const medianTs = timestamps.length % 2 !== 0
            ? timestamps[mid]
            : (timestamps[mid - 1] + timestamps[mid]) / 2;

        bpPositions.push({
            tactus: currentBp.tactus,
            tatum: currentBp.tatum,
            beatpoints: group,
            timestamp: medianTs,
            isAnchor: group.some(bp => bp.isAnchor)
        });

        i = j;
    }
    return bpPositions;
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
 * @deprecated
 * @returns 
 */
export function refineMeterOld(measures: BpMeasure[]): BpMeasure[] {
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

export function refineMeter(measures: BpMeasure[]): BpMeasure[] {
    if (measures.length === 0) return [];

    const refined: BpMeasure[] = [];
    // Assume simple (4/4) unless the first measure provides a strong mandate
    let lastIsCompound = false;

    for (const m of measures) {
        let simpleVotes = 0;
        let compoundVotes = 0;
        const num = m.meter[0];

        for (const pos of m.bpPositions) {
            const t = pos.tatum;
            if (t === 0) continue; // Downbeat provides no subdivisional info

            // --- Compound Logic (8ths at 0, 8, 16) ---
            if (t % 8 === 0) {
                compoundVotes += 3;
            }

            // --- Simple Logic (16ths at 0, 6, 12, 18) ---
            // 12 is the half-tactus point (shared between simple and compound)
            if (t % 6 === 0 && t % 12 !== 0) {
                simpleVotes += 2;
            } else if (t % 12 === 0) {
                // If it's a 12, it's shared, but usually implies simple time 
                // in standard performance.
                simpleVotes += 0.5;
            }
        }

        // --- Decision Logic with Hysteresis ---

        // 1. Calculate if there is a "Strong" mandate to switch
        const strongCompound = compoundVotes > (simpleVotes * 2);
        const strongSimple = simpleVotes > (compoundVotes * 2);

        let currentIsCompound: boolean;

        // 2. Determine current state based on previous measure
        if (lastIsCompound) {
            // If the previous measure was compound, stay compound 
            // unless simple evidence is overwhelmingly stronger.
            currentIsCompound = !strongSimple;
        } else {
            // If the previous measure was simple, stay simple 
            // unless compound evidence is overwhelmingly stronger.
            currentIsCompound = strongCompound;
        }

        // 3. Apply the meter (3n/8 for compound, n/4 for simple)
        if (currentIsCompound) {
            m.meter = [num * 3, 8];
            m.nTactus = num * 3; // Keep nTactus synced if necessary
        } else {
            m.meter = [num, 4];
            m.nTactus = num;
        }

        lastIsCompound = currentIsCompound;
        refined.push(m);
    }

    return refined;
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

/**
 * Provide a preliminary quantization from the prediction result (with meter info, beat phase sorted)
 * @param beatPoints 
 * @returns 
 */
export function precomputeBeatGrid(beatPoints: BeatPoint[]) {
    if (beatPoints.length == 0) return []
    const beatPosList = computeBpPos(beatPoints)
    // console.debug("precompute measure, beatposlist:", beatPosList)
    // let measures = refineMeter(sliceIntoMeasures(beatPosList))
    const measures = sliceOfflineMeasures(beatPosList)
    return refineMeter(measures)
}




/*************************************************************************
 * V2 Impl. Algorithm design
 * 1. Take in the entire predicted beat points and new beat points. 
 * 2. Obtain BeatPos from both sides with a certain overlap percent.
 * 3. Reconcile phase mismatch for the region bounded by anchor points.
 * 4. Perform standard phase/meter inference for the rest of the two segments
 * 
 * - Removed, as we moved to streaming approach with overlapping chunk
 * - No need to reconcile offline predictions anymore!
 * - still need to reconcile with online results.
 *************************************************************************/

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
 * Convert BeatPoints to clean measures
 * @param beatPoints 
 */
export function offlineBeatPointsToBPMeasures(beatPoints: BeatPoint[]): BpMeasure[] {
    // console.debug("Start offline beat points conversion", beatPoints)
    const measures = precomputeBeatGrid(beatPoints)
    return measures
}


//////////////////////////////////////////////
// Logic fo Transcription Engine Score update
//////////////////////////////////////////////

export function sliceOfflineMeasures(bpPositions: BpPos[]): BpMeasure[] {
    if (bpPositions.length === 0) return [];

    const TACTUS_MAX_GAP_LIMIT = 500; // Match your global constant

    // 1. Calculate Global Tempo (Seconds/Milliseconds per Beat)
    const beatGaps: number[] = [];
    const tmpAnchors = bpPositions.filter(p => p.tatum === 0);

    for (let i = 1; i < tmpAnchors.length; i++) {
        const prev = tmpAnchors[i - 1];
        const curr = tmpAnchors[i];
        if (curr.tactus > prev.tactus) {
            const numBeats = curr.tactus - prev.tactus;
            beatGaps.push((curr.timestamp - prev.timestamp) / numBeats);
        }
    }

    // Fallback to 1000ms (1 beat per second) if no anchors found
    const globalSpb = beatGaps.length > 0 ? getMedian(beatGaps) : 1000;

    const measures: BpMeasure[] = [];
    let currMeasurePos: BpPos[] = [];
    const ambiguousIndices: number[] = []; // Stack for backfilling

    for (let i = 0; i < bpPositions.length; i++) {
        const curr = bpPositions[i];
        const nextBp = bpPositions[i + 1] || null;
        currMeasurePos.push(curr);

        // --- 1. End of Measure Detection ---
        let isNewMeasure = false;
        if (!nextBp) {
            isNewMeasure = true;
        } else if (
            nextBp.tactus < curr.tactus ||
            (nextBp.tactus === curr.tactus && nextBp.tatum < curr.tatum) ||
            (nextBp.tactus === curr.tactus && nextBp.tatum === curr.tatum &&
                (nextBp.timestamp - curr.timestamp) > TACTUS_MAX_GAP_LIMIT)
        ) {
            isNewMeasure = true;
        }

        if (!isNewMeasure) continue;

        // --- 2. Local Meter Inference ---
        let inferredUpper = 0;
        if (nextBp && (nextBp.timestamp - curr.timestamp) <= TACTUS_MAX_GAP_LIMIT) {
            // Adjust current timestamp to the start of the beat if it was at a tatum offset
            const tatumOffset = curr.tatum > 0 ? (curr.tatum / 24.0) * globalSpb : 0;
            const currBaseTime = curr.timestamp - tatumOffset;
            const gapTime = nextBp.timestamp - currBaseTime;

            // Round to nearest integer beat, constrained between (max_seen + 1) and 5
            inferredUpper = Math.max(curr.tactus + 1, Math.min(5, Math.round(gapTime / globalSpb)));
        }

        // Create the measure object
        const mIdx = measures.length;
        measures.push({
            bpPositions: [...currMeasurePos],
            meter: [inferredUpper, 4],
            nTactus: inferredUpper,
            _isOnline: false
        });
        currMeasurePos = [];

        // --- 3. Backfill Logic ---
        if (inferredUpper === 0) {
            ambiguousIndices.push(mIdx);
        } else {
            // Fill all previous measures that were waiting for a valid meter
            while (ambiguousIndices.length > 0) {
                const idx = ambiguousIndices.pop()!;
                measures[idx].meter = [inferredUpper, 4];
                measures[idx].nTactus = inferredUpper;
            }
        }
    }

    // --- 4. Final Cleanup ---
    // Handle edge case where the piece ends with ambiguous measures
    if (ambiguousIndices.length > 0 && measures.length > ambiguousIndices.length) {
        // Find the index of the last valid measure before the ambiguous block
        const lastValidIdx = ambiguousIndices[0] - 1;
        const fallbackMeter = lastValidIdx >= 0 ? measures[lastValidIdx].meter : [4, 4];

        for (const idx of ambiguousIndices) {
            measures[idx].meter = [fallbackMeter[0], fallbackMeter[1]];
            measures[idx].nTactus = fallbackMeter[0];
        }
    } else if (ambiguousIndices.length === measures.length) {
        // Everything was ambiguous (unlikely but possible)
        for (const m of measures) {
            m.meter = [4, 4];
            m.nTactus = 4;
        }
    }

    return measures;
}