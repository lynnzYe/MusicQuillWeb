// interpolator.ts

import { Measure, RawMidiEvent, StructuredNote, BeatPoint, BpMeasure, BpPos } from '../types/types';
import { INTERPOLATE_LEN, CHORD_THRES, MAX_QUARTER_MEASURE, QUANTIZE_LEVEL } from '../types/music'
import { assert, calBeatPointDistance, createBpointID, getMidiID } from '../util/util'
import { computeBpPos, inferMeterType } from './OfflineInterpolator';
// TODO sometimes the interpolator separates two nearby beats to different measures/positions, some weird bug with shift measure?

const EPS = 30

type MeterType = 'simple' | 'compound'

interface DurUpdate {
    duration: number;
    offTimeStamp: number;
}

export interface DurUpdateDict {
    [id: string]: DurUpdate;
}

export interface BeatPointSync {
    beatPoints: BeatPoint[],
    durUpdate: DurUpdateDict
}


export class OnlineBeatInterpolator {
    /**
     * [NEW] Online Beat Interpolator returns BeatPoint rather than StructuredNote to decouple the score arrangment logic from beat tracking.
     */
    private beatTimes: number[] = [];
    private activeNotes = new Map<number, { startTime: number; beatPoint: BeatPoint }>();
    private runningTactusIdx = 0;
    private _globalTactus = 0; // Increasing forever until reset. Helps calculating distance between BeatPoints

    private meterType = 'simple'
    private quantLevel = 0.25;  // Start with default 4/4 16th note level (quarter note * 0.25)


    reset() {
        this.beatTimes = [];
        this.activeNotes.clear();
        this.runningTactusIdx = 0
        this._globalTactus = 0;
        this.meterType = 'simple'
        this.quantLevel = 0.25;
    }

    changeMeterType(type: MeterType) {
        console.warn("change meter type not fully tested yet. may cause problem")
        this.meterType = type
    }

    /**
     * May call this function if you are confident currently in a different meter (e.g. from offline tracker's signals)
     * @param qLevel 
     */
    changeQuantLevel(qLevel: number) {
        assert((Math.abs(qLevel - 0.25) < 1e-5) || (Math.abs(qLevel - 0.5) < 1e-5), 'Currently only 8th and 16th-note-level quantization supported')
        this.quantLevel = qLevel
    }

    private quantStep() {
        const qUnit = Math.round(0.5 / this.quantLevel * 100) / 100
        if (this.meterType == 'simple') {
            return 1 / (2 * qUnit) // 16th note -> 4 dvisions per beat
        } else {
            return 1 / (3 * qUnit) // 16th note -> 6 divisions per beat
        }
    }


    /**
     * This follows the `processBeat` method (see below) but also returns list of beatpoint id where duration (& midi ptr's offset time) needs to be modified.
     * @param beatTime 
     * @param midiSegmentEvents 
     * @param tactusIdx what is the last tactus idx? used for stateful tactus increment for post processing
     *                  
     * @returns BeatPoint[]
     */
    processBeatWithSync(beatTime: number, midiSegmentEvents: RawMidiEvent[]): BeatPointSync {
        // BeatTime bounds the latest onset time of all input Segments due to how a block is constructed
        const bpointList: BeatPoint[] = []
        const durUpdateDict: DurUpdateDict = {}
        const prevBeatTime = this.beatTimes.length > 0 ? this.beatTimes.at(-1) : beatTime

        // 1. Check if current segment belongs to the same tactus & tatum as last input
        if (Math.abs(prevBeatTime - beatTime) < CHORD_THRES) {
            this.beatTimes.push(beatTime)
            if (midiSegmentEvents.some(e => e.beatType == 'db')) {
                // console.debug("reset running tactus!!!!!")
                this.runningTactusIdx = 0 // Reset tactus to account for downbeat
            }
            // This means consecutive beat/downbeat predicted. The note must have tatum=0, tactus=last input (though may get overriden by downbeat logic)
            for (const event of midiSegmentEvents) {
                const bpoint: BeatPoint = { id: createBpointID(event), timestamp: event.timestamp, tactus: this.runningTactusIdx, tatum: 0, isAnchor: false, midiPtr: event, isOnline: true, _globalTactus: this._globalTactus };
                if (event.type === 'on') {
                    bpointList.push(bpoint);
                    this.activeNotes.set(event.pitch, { startTime: event.timestamp, beatPoint: bpoint });
                } else if (event.type === 'off') {
                    const [id, durUpdate] = this.retNoteOffUpdate(event, bpoint) // Update past beat points' duration (& midi event's offset time)
                    durUpdateDict[id] = durUpdate
                }
            }
            return { beatPoints: bpointList, durUpdate: durUpdateDict };
        }

        // 2. Build beat grid for quantization
        // - reaching this logic means that current segment contain notes tatum != 0, requires interpolation/quantization
        const sortedMIDI = [...midiSegmentEvents].sort((a, b) => a.timestamp - b.timestamp);
        const beatGrid = this.buildBeatGrid(prevBeatTime, beatTime);

        // console.debug("Running tactus:", this.runningTactusIdx, 'global:', this._globalTactus)

        // 3. Loop through each event to quantize the beat
        for (const event of sortedMIDI) {
            const t = event.timestamp;
            let iStart = 0
            let tactus = this.runningTactusIdx;
            // Find the interval that bounds current event. In our case it is trivial as there's only one interval
            for (let i = 0; i < beatGrid.length - 1; i++) {
                if (beatGrid[i] - EPS < t && t < beatGrid[i + 1] + EPS) { // small error tolerance
                    iStart = i
                    break;
                }
            }
            const intervalStart = beatGrid[iStart];
            const intervalEnd = beatGrid.length > 1 ? beatGrid[iStart + 1] : intervalStart;
            const intervalDuration = intervalEnd - intervalStart;

            // 2. Compute relative position and quantize
            const relative = Math.max(0, (t - intervalStart) / intervalDuration);
            let tatum = 24 * Math.round(relative / this.quantStep()) * this.quantStep();
            if (tatum == 24) {
                tactus += 1
                tatum = 0
            }
            if (event.beatType != 'n') {
                tatum = 0 // Make sure we never have tatum = 1 or something for on beat events
            }
            const bpoint: BeatPoint = { id: createBpointID(event), timestamp: t, tactus: tactus, tatum: tatum, isAnchor: false, midiPtr: event, isOnline: true, _globalTactus: this._globalTactus }
            if (event.type === 'on') {
                // append the new beatpoint - always corresponds to note on events
                bpointList.push(bpoint)
                this.activeNotes.set(event.pitch, { startTime: event.timestamp, beatPoint: bpoint });
            } else if (event.type === 'off') {
                const [id, durUpdate] = this.retNoteOffUpdate(event, bpoint)
                durUpdateDict[id] = durUpdate
            }
        }
        // console.debug("====Running tactus", this.runningTactusIdx, this._globalTactus)
        const tactusIncrement = bpointList.length >= 1 ? bpointList.at(-1).tactus - this.runningTactusIdx : 0
        assert(tactusIncrement <= 1, 'beat online interpolator tactus increment can only be 1')
        this.runningTactusIdx += tactusIncrement
        this._globalTactus += tactusIncrement

        this.beatTimes.push(beatTime);
        if (this.beatTimes.length > INTERPOLATE_LEN) {
            this.beatTimes.shift();
        }

        return { beatPoints: bpointList, durUpdate: durUpdateDict }
    }

    /**
     * post-process a midi event segment (in between two consecutive beats), and return BeatPoints for Score Transcription
     * NOTICE: tactus labels produced by Online MBT are always continuous - we don't handle FN, hence every beat will "correspond" to a midi event
     * - This may not be the case if FN is handled (e.g. if use graphical model for post processing)
     * @param beatTime 
     * @param midiSegmentEvents 
     * @param tactusIdx what is the last tactus idx? used for stateful tactus increment for post processing
     *                  
     * @returns BeatPoint[]
     */
    processBeat(beatTime: number, midiSegmentEvents: RawMidiEvent[]): BeatPoint[] {
        // BeatTime bounds the latest onset time of all input Segments due to how a block is constructed
        const bpointList: BeatPoint[] = []
        const prevBeatTime = this.beatTimes.length > 0 ? this.beatTimes.at(-1) : beatTime

        // 1. Check if current segment belongs to the same tactus & tatum as last input
        if (Math.abs(prevBeatTime - beatTime) < CHORD_THRES) {
            this.beatTimes.push(beatTime)
            if (midiSegmentEvents.some(e => e.beatType == 'db')) {
                // console.debug("reset running tactus!!!!!")
                this.runningTactusIdx = 0 // Reset tactus to account for downbeat
            }
            // This means consecutive beat/downbeat predicted. The note must have tatum=0, tactus=last input (though may get overriden by downbeat logic)
            for (const event of midiSegmentEvents) {
                const bpoint: BeatPoint = { id: createBpointID(event), timestamp: event.timestamp, tactus: this.runningTactusIdx, tatum: 0, isAnchor: false, midiPtr: event, isOnline: true, _globalTactus: this._globalTactus };
                if (event.type === 'on') {
                    bpointList.push(bpoint);
                    this.activeNotes.set(event.pitch, { startTime: event.timestamp, beatPoint: bpoint });
                } else if (event.type === 'off') {
                    this.handleNoteOff(event, bpoint) // Update past beat points' duration (& midi event's offset time)
                }
            }
            return bpointList;
        }

        // 2. Build beat grid for quantization
        // - reaching this logic means that current segment contain notes tatum != 0, requires interpolation/quantization
        const sortedMIDI = [...midiSegmentEvents].sort((a, b) => a.timestamp - b.timestamp);
        const beatGrid = this.buildBeatGrid(prevBeatTime, beatTime);

        // console.debug("Running tactus:", this.runningTactusIdx, 'global:', this._globalTactus)

        // 3. Loop through each event to quantize the beat
        for (const event of sortedMIDI) {
            const t = event.timestamp;
            let iStart = 0
            let tactus = this.runningTactusIdx;
            // Find the interval that bounds current event. In our case it is trivial as there's only one interval
            for (let i = 0; i < beatGrid.length - 1; i++) {
                if (beatGrid[i] - EPS < t && t < beatGrid[i + 1] + EPS) { // small error tolerance
                    iStart = i
                    break;
                }
            }
            const intervalStart = beatGrid[iStart];
            const intervalEnd = beatGrid.length > 1 ? beatGrid[iStart + 1] : intervalStart;
            const intervalDuration = intervalEnd - intervalStart;

            // 2. Compute relative position and quantize
            const relative = Math.max(0, (t - intervalStart) / intervalDuration);
            let tatum = 24 * Math.round(relative / this.quantStep()) * this.quantStep();
            if (tatum == 24) {
                tactus += 1
                tatum = 0
            }
            if (event.beatType != 'n') {
                tatum = 0 // Make sure we never have tatum = 1 or something for on beat events
            }
            const bpoint: BeatPoint = { id: createBpointID(event), timestamp: t, tactus: tactus, tatum: tatum, isAnchor: false, midiPtr: event, isOnline: true, _globalTactus: this._globalTactus }
            if (event.type === 'on') {
                // append the new beatpoint - always corresponds to note on events
                bpointList.push(bpoint)
                this.activeNotes.set(event.pitch, { startTime: event.timestamp, beatPoint: bpoint });
            } else if (event.type === 'off') {
                this.handleNoteOff(event, bpoint)
            }
        }
        // console.debug("====Running tactus", this.runningTactusIdx, this._globalTactus)
        const tactusIncrement = bpointList.length >= 1 ? bpointList.at(-1).tactus - this.runningTactusIdx : 0
        assert(tactusIncrement <= 1, 'beat online interpolator tactus increment can only be 1')
        this.runningTactusIdx += tactusIncrement
        this._globalTactus += tactusIncrement

        this.beatTimes.push(beatTime);
        if (this.beatTimes.length > INTERPOLATE_LEN) {
            this.beatTimes.shift();
        }

        return bpointList
    }

    /**
     * @param event 
     * @param bpoint const, not modified
     */
    private handleNoteOff(event: RawMidiEvent, bpoint: BeatPoint) {
        const active = this.activeNotes.get(event.pitch);
        if (active != null) {
            active.beatPoint.midiPtr.offTimeStamp = event.timestamp // Update noteoff time for future usage (e.g. offline refinement)
            active.beatPoint.duration = calBeatPointDistance(active.beatPoint, bpoint)
            this.activeNotes.delete(event.pitch);
        }
    }

    /**
     * @param event 
     * @param bpoint const, not modified
     * @returns 
     */
    private retNoteOffUpdate(event: RawMidiEvent, bpoint: BeatPoint): [string, DurUpdate] {
        const active = this.activeNotes.get(event.pitch);
        if (active != null) {
            const id = active.beatPoint.id
            assert(id != null, 'All beat points should be created with a unique ID assigned')
            const offTimeStamp = event.timestamp // Update noteoff time for future usage (e.g. offline refinement)
            const duration = calBeatPointDistance(active.beatPoint, bpoint)
            this.activeNotes.delete(event.pitch);
            return [id, {
                duration: duration,
                offTimeStamp: offTimeStamp
            }]
        }
    }

    private buildBeatGrid(prevBeatTime: number, currBeatTime: number): number[] {
        if (Math.abs(prevBeatTime - currBeatTime) < CHORD_THRES) {
            return [currBeatTime];
        }
        return [prevBeatTime, currBeatTime];
    }
}

/**
 * Core logic to convert BeatPoints from online beat interpolator to structured measures with time signatures
 * - ready to be convered to StructuredNotes
 * @param beatpoints 
 * @returns 
 */
export function onlineBeatPointsToBPMeasures(beatpoints: BeatPoint[], dbtGuideTime: number[] | null = null): BpMeasure[] {
    if (beatpoints.length == 0) { return [] }

    if (!beatpoints[0].isOnline) {
        console.error('ERRPR: onlineBeatPointsToBPMeasures can only process online beat points (may ignore this if in test mode)')
    }
    // console.debug("Online beat poitns:", beatpoints)

    // 1. Update downbeat tactus (beatpoints from online MBT are always sorted by time - contrary to offline beatphase)
    updateBeatPointDownbeatTactus(beatpoints, dbtGuideTime)

    // 2. Derive structure from dbt hints

    // 3. Compute measure and meter (may consider user guidance if applicable)
    return computeOnlineMeasure(beatpoints)
}

export function computeOnlineMeasure(beatPoints: BeatPoint[]): BpMeasure[] {
    if (beatPoints.length == 0) { return [] }
    const beatPosList = computeBpPos(beatPoints)
    return sliceMeasureOnline(beatPosList)
}

export function sliceMeasureOnline(beatPosList: BpPos[]): BpMeasure[] {
    if (beatPosList.length === 0) return [];

    const measures: BpMeasure[] = [];
    const boundaryIndices: number[] = [0]; // Always start with the first element
    for (let i = 1; i < beatPosList.length; i++) {
        const prev = beatPosList[i - 1];
        const curr = beatPosList[i];

        if (curr.tactus === 0 && prev.tactus !== 0) {
            boundaryIndices.push(i); // In online MBT, preliminary boundary is always when there's a new 0
        }
    }
    boundaryIndices.push(beatPosList.length); // Add a "virtual" boundary at the end to close the last segment

    let lastMeter: [number, number] = [4, 4]; // Default starting meter
    // console.debug("Boundary indices:", boundaryIndices)
    for (let b = 0; b < boundaryIndices.length - 1; b++) {
        const start = boundaryIndices[b];
        const end = boundaryIndices[b + 1];
        const segment = beatPosList.slice(start, end);
        const isLast = (b === boundaryIndices.length - 2);
        processSegment(segment, isLast);
    }
    // console.debug("Grouped beatpos:", beatPosList)

    /**
     * Internal helper to process a group of BpPos into one or more BpMeasures
     */
    function processSegment(segment: BpPos[], isLast: boolean = false) {
        if (segment.length === 0) return;

        // 1. Initial metadata for the whole segment
        const segmentStartTactus = segment[0].tactus;
        const maxTactusInSegment = (segment.at(-1).tactus - segmentStartTactus) + 1;
        const meterType = inferMeterType(segment);
        const multiplier = meterType === 8 ? 3 : 1;

        // 2. Logic to determine slicing behavior
        // If segment is short (<=4), it defines the meter. (support 2/4~4/4)
        // If segment is long (>4), we use the last known meter to slice it.
        let remaining = [...segment];

        // Case A: The segment itself defines a new standard meter
        if (maxTactusInSegment <= 4 && !isLast) {
            const nTactus = maxTactusInSegment;
            const meter: [number, number] = [nTactus * multiplier, meterType];

            // Clean and Push
            normalizeTactus(remaining, segmentStartTactus);
            measures.push({
                bpPositions: remaining,
                meter: meter,
                nTactus: nTactus,
                _isOnline: true,
            });

            lastMeter = meter; // UPDATE the global state for future segments
            return;
        }

        // Case B: Long segment or Last segment (Requires slicing)
        while (remaining.length > 0) {
            const currentBaseTactus = remaining[0].tactus;
            const preferredNTactus = lastMeter[0] / multiplier;

            // Find boundary for the next slice
            let splitIdx = 0;
            while (splitIdx < remaining.length) {
                const relativeTactus = remaining[splitIdx].tactus - currentBaseTactus;
                if (relativeTactus < preferredNTactus) {
                    splitIdx++;
                } else {
                    break;
                }
            }

            const chunk = remaining.splice(0, splitIdx);

            // Determine nTactus: 
            // If it's a full slice, use preferredNTactus. 
            // If it's the remainder of a segment, use the actual count.
            const actualNTactus = Math.max(...chunk.map(p => p.tactus - currentBaseTactus)) + 1;

            // Final length check: if we are slicing a long segment, 
            // the intermediate measures should usually be the preferred length
            const measureLen = (remaining.length > 0) ? preferredNTactus : actualNTactus;

            normalizeTactus(chunk, currentBaseTactus);

            const meter: [number, number] = [measureLen * multiplier, meterType];
            measures.push({
                bpPositions: chunk,
                meter: meter,
                nTactus: measureLen
            });

            // Note: We don't necessarily update lastMeter here if it's just a "leftover" slice,
            // unless you want the next segment to inherit the truncated length.
        }
    }

    return measures;
}


function normalizeTactus(chunk: BpPos[], offset: number) {
    chunk.forEach(pos => {
        pos.tactus -= offset;
        if (pos._globalTactus !== undefined) pos._globalTactus -= offset;
        // pos.beatpoints.forEach(bp => {
        //     bp.tactus -= offset;
        // });
    });
}

export function updateBeatPointDownbeatTactus(beatpoints: BeatPoint[], dbtGuideTime: number[] | null) {
    let i = 0;
    const n = beatpoints.length;

    // Handle downbeat guidance if provided - stick to the nearest beat event
    if (dbtGuideTime && dbtGuideTime.length > 0) {
        for (const guideTime of dbtGuideTime) {
            let bestIdx = -1;
            let minAbsDiff = CHORD_THRES;

            for (let k = 0; k < n; k++) {
                if (beatpoints[k].tatum !== 0) continue;

                const diff = beatpoints[k].timestamp - guideTime;
                const absDiff = Math.abs(diff);
                if (diff > CHORD_THRES) break;

                if (absDiff < minAbsDiff) {
                    minAbsDiff = absDiff; // Update with the absolute distance
                    bestIdx = k;
                }
            }

            // If a valid neighbor was found within CHORD_THRES, mark it as a downbeat & anchor
            if (bestIdx !== -1) {
                beatpoints[bestIdx].tactus = 0;  // Handle previous beat next downbeat case
                beatpoints[bestIdx].isAnchor = true;
            }
        }
    }

    // Loop through all beatPoints and see if there are consecutive beat + downbeat events - if IOI small, they should all be downbeats
    while (i < n) {
        if (beatpoints[i].tatum !== 0) {
            i++; // Only start clustering if the current point is on a beat
            continue;
        }

        let j = i;
        let hasDownbeat = false;

        // 1. Find the boundary of the current "chord cluster"
        while (j < n) {
            if (beatpoints[j].tactus === 0) {
                hasDownbeat = true;
            }

            // Look ahead: Continue cluster if next note is close AND also tatum 0
            if (
                j + 1 < n &&
                (beatpoints[j + 1].timestamp - beatpoints[j].timestamp) < CHORD_THRES &&
                beatpoints[j + 1].tatum === 0
            ) {
                j++;
            } else {
                break;
            }
        }

        // 2. If any note in this cluster was marked as a downbeat, sync the whole cluster
        if (hasDownbeat) {
            for (let k = i; k <= j; k++) {
                beatpoints[k].tactus = 0;
                beatpoints[k].isAnchor = true
                // tatum is already 0 based on our loop guard/condition
            }
        }

        // 3. Move i to the next un-checked beatpoint
        i = j + 1;
    }
}

export function anchorDownbeats(beatpoints: BeatPoint[]) {

}

interface IntpResult {
    snotes: StructuredNote[],
    snoteMap: Map<string, StructuredNote>
}


export abstract class OnlineInterpolator {
    processBeat(beatTime: number,
        midiSegmentEvents: RawMidiEvent[],
        cleanupRest?: boolean
    ): IntpResult {
        // Update StructuredNote per beat received (for MIDI events in between)
        return {
            snotes: [], snoteMap: null
        }
    }
    reset() { }
}

export class NaiveOnlineInterpolator extends OnlineInterpolator {
    constructor() {
        super()
        console.warn("This is the old logic for online beat interpolation and kept for legacy. ",
            "You should use OnlineBeatInterpolator for seamless integration with offline interpolation")
    }
    private beatTimes: number[] = [];
    private activeNotes = new Map<number, { startTime: number; structNote: StructuredNote }>();

    private currentMeasureNumber = 1; // Constantly accumulating
    private currentMeasureQuarterOffset = 0;
    private lastMeasureShiftTime = -1000;

    private readonly quantLevel = QUANTIZE_LEVEL;

    /**
     * post-process a midi event segment (in between two consecutive beats)
     * @param beatTime 
     * @param midiSegmentEvents 
     * @returns quantized StructuredNote array
     */
    processBeat(beatTime: number, midiSegmentEvents: RawMidiEvent[]): IntpResult {
        // console.debug("midi segment looks like", midiSegmentEvents)
        var retStructNotes: StructuredNote[] = []
        var retSnoteMap = new Map<string, StructuredNote>();

        const sortedMIDI = [...midiSegmentEvents].sort((a, b) => a.timestamp - b.timestamp);
        const prevBeatTime = this.beatTimes.length > 0
            ? this.beatTimes[this.beatTimes.length - 1]
            : (sortedMIDI.length > 0 ? sortedMIDI[0].timestamp : beatTime);

        const beatGrid = this.buildBeatGrid(prevBeatTime, beatTime);
        const EPS = 30;

        for (const event of sortedMIDI) {
            const t = event.timestamp;

            // 1. Determine grid interval
            let gridIndex = 0;
            for (let i = 0; i < beatGrid.length - 1; i++) {
                if (t >= beatGrid[i] - EPS && t < beatGrid[i + 1] + EPS) {
                    gridIndex = i;
                    break;
                }
            }

            const intervalStart = beatGrid[gridIndex];
            const intervalEnd = beatGrid.length > 1 ? beatGrid[gridIndex + 1] : intervalStart;
            const intervalDuration = intervalEnd - intervalStart;

            // 2. Compute relative position and quantize
            const relative = intervalDuration <= 0 ? 0 : (t - intervalStart) / intervalDuration;
            const quantizedInBeat = Math.round(relative / this.quantLevel) * this.quantLevel;

            // 3. Detect measure break triggers
            const isDownbeatTrigger = event.beatType === 'db' && Math.abs(t - this.lastMeasureShiftTime) > CHORD_THRES;
            // Check overflow based on the absolute position in the current measure
            const currentPosInMeasure = this.currentMeasureQuarterOffset + gridIndex + quantizedInBeat;
            const isOverflowTrigger = currentPosInMeasure >= MAX_QUARTER_MEASURE;

            if (isDownbeatTrigger || isOverflowTrigger) {
                this.currentMeasureNumber++;

                // Recalibrate the offset so that the trigger point (gridIndex + quantized) becomes 0.0
                // New logic: onset = newOffset + gridIndex + quantized = 0
                this.currentMeasureQuarterOffset = -(gridIndex + quantizedInBeat);

                if (isDownbeatTrigger) {
                    this.lastMeasureShiftTime = t;
                    this.reviseRecentNotes(t, retStructNotes);
                }
            }

            // 4. Calculate onset relative to the (potentially just reset) measure
            const onset = this.currentMeasureQuarterOffset + gridIndex + quantizedInBeat;

            if (event.type === 'on') {
                let sNote = this.handleNoteOn(event, onset)
                retSnoteMap.set(getMidiID(event), sNote)
                retStructNotes.push(sNote);
            } else if (event.type === 'off') {
                this.handleNoteOff(event, onset);
            }
        }

        // 5. Advance the metrical cursor for the next segment
        // If we processed an interval (beatGrid.length > 1), we advance by that many quarters
        this.currentMeasureQuarterOffset += (beatGrid.length - 1);

        // Safety: If the offset naturally hits the limit exactly at the beat boundary
        if (this.currentMeasureQuarterOffset >= MAX_QUARTER_MEASURE - 0.001) {
            const wraps = Math.floor(this.currentMeasureQuarterOffset / MAX_QUARTER_MEASURE);
            this.currentMeasureNumber += wraps;
            this.currentMeasureQuarterOffset -= (wraps * MAX_QUARTER_MEASURE);
        }

        this.beatTimes.push(beatTime);
        if (this.beatTimes.length > INTERPOLATE_LEN) {
            this.beatTimes.shift();
        }

        return { snotes: retStructNotes, snoteMap: retSnoteMap }
    }

    private buildBeatGrid(prevBeatTime: number, currBeatTime: number): number[] {
        if (Math.abs(prevBeatTime - currBeatTime) < CHORD_THRES) {
            return [currBeatTime];
        }
        return [prevBeatTime, currBeatTime];
    }

    private handleNoteOn(event: RawMidiEvent, onset: number) {
        const id = getMidiID(event);
        const note: StructuredNote = {
            id,
            pitch: event.pitch,
            onset: Math.max(0, Math.round(onset * 4) / 4),
            duration: 0.5,
            staff: event.handType == null ? (event.pitch >= 60 ? 1 : 2) :
                (event.handType == 'treble' ? 1 : 2),
            voice: 1,
            inferedMeasure: this.currentMeasureNumber,
            midiEvent: event,
            offlineFix: false // Whether we trust the revision
        };
        this.activeNotes.set(event.pitch, { startTime: event.timestamp, structNote: note });
        return note;
    }

    /**
     * Update the duration of past notes.
     * Assume one active pitch (including channel info could be more robust)
     * @param event
     * @param onsetAtOff 
     * @returns 
     */
    private handleNoteOff(event: RawMidiEvent, onsetAtOff: number) {
        const active = this.activeNotes.get(event.pitch);
        if (!active) return;

        const note = active.structNote
        if (note) {
            const absoluteOnsetAtOff = (this.currentMeasureNumber * MAX_QUARTER_MEASURE) + onsetAtOff;
            const absoluteOnsetAtStart = (note.inferedMeasure * MAX_QUARTER_MEASURE) + note.onset;
            const duration = absoluteOnsetAtOff - absoluteOnsetAtStart;
            note.duration = Math.max(QUANTIZE_LEVEL, Math.round(duration * 4) / 4);
        }
        this.activeNotes.delete(event.pitch);
    }


    private reviseRecentNotes(downbeatTime: number, tmpStructNotes: StructuredNote[]) {
        for (let i = tmpStructNotes.length - 1; i >= 0; i--) {
            const note = tmpStructNotes[i];
            const noteTimestamp = parseFloat(note.id.split('-')[0]);
            if (Math.abs(downbeatTime - noteTimestamp) < CHORD_THRES) {
                note.inferedMeasure = this.currentMeasureNumber;
                note.onset = 0;
            } else if (downbeatTime - noteTimestamp > CHORD_THRES * 1.5) {
                break;
            }
        }
    }

    reset() {
        this.activeNotes.clear();
        this.beatTimes = [];
        this.currentMeasureNumber = 1;
        this.currentMeasureQuarterOffset = 0;
        this.lastMeasureShiftTime = -1000;
    }
}
