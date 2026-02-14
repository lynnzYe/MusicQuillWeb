// interpolator.ts

import { Measure, RawMidiEvent, StructuredNote } from '../types/types';

const INTERPOLATE_LEN = 8;
const CHORD_THRES = 90; // a bit higher than MIR convention to resolve frequent beat prediction
const MAX_QUARTER_MEASURE = 4; // If no downbeat predicted, measure will increase forever. Not ideal.

// TODO sometimes the interpolator separates two nearby beats to different measures/positions, some weird bug with shift measure?


/**
 * Converts a flat array of StructuredNotes into grouped Measures,
 * performing duration cleanup for score aesthetics.
 */
export function convertStructuredNotesToMeasures(
    structNotes: StructuredNote[]
): Measure[] {
    if (structNotes.length === 0) {
        return [{ number: 1, notes: [], timeSignature: [4, 4], keySignature: 0 }];
    }

    // 1. Group notes by measure
    const measureMap = new Map<number, StructuredNote[]>();
    for (const note of structNotes) {
        if (!measureMap.has(note.measure)) measureMap.set(note.measure, []);
        measureMap.get(note.measure)!.push(note);
    }

    const sortedMeasureNumbers = Array.from(measureMap.keys()).sort((a, b) => a - b);
    const measures: Measure[] = [];

    for (const measureNumber of sortedMeasureNumbers) {
        const rawNotes = measureMap.get(measureNumber)!;
        const cleanedNotes = applyScoreHeuristics(rawNotes);

        measures.push({
            number: measureNumber,
            notes: cleanedNotes,
            timeSignature: [4, 4],
            keySignature: 0
        });
    }

    return measures;
}

/**
 * Heuristic cleanup for transcription aesthetics:
 * 1. Fills gaps between notes on the same staff if < 1 quarter.
 * 2. Strictly cut off durations extending beyond current measure boundary (4/4 assumed).
 */
function applyScoreHeuristics(notes: StructuredNote[]): StructuredNote[] {
    // Deep copy to avoid mutating original state before cleanup logic
    const result = notes.map(n => ({ ...n })).sort((a, b) => (a.staff - b.staff) || (a.onset - b.onset));
    const MEASURE_LENGTH = 4.0;

    // 1. Gap Filling Per Staff
    for (let s = 1; s <= 2; s++) {
        const staffNotes = result.filter(n => n.staff === s);
        for (let i = 0; i < staffNotes.length - 1; i++) {
            const curr = staffNotes[i];
            const next = staffNotes[i + 1];

            const gap = next.onset - (curr.onset + curr.duration);
            // If rest < 1.0 quarters, extend the current note to meet the next onset
            if (gap > 0 && gap < 1.0) {
                curr.duration = Math.round((next.onset - curr.onset) * 4) / 4;
                // curr.offlineFix = true;
            }
        }
    }

    // 2. Strict Measure Cutoff
    for (const note of result) {
        if (note.onset + note.duration > MEASURE_LENGTH) {
            // Don't move the onset, but clip the duration
            const remaining = MEASURE_LENGTH - note.onset;
            // If remaining space is negligible, force a 16th note (0.25)
            note.duration = Math.max(0.25, Math.round(remaining * 4) / 4);
            // note.offlineFix = true;
        }

        // Safety check for duration validity
        if (note.duration <= 0) {
            note.duration = 0.25;
            // note.offlineFix = true;
        }
    }

    return result;
}

export abstract class OnlineInterpolator {
    processBeat(beatTime: number,
        isDownbeat: boolean,
        midiSegmentEvents: RawMidiEvent[]
    ): StructuredNote[] {
        // Update StructuredNote per beat received (for MIDI events in between)
        return []
    }
    reset() { }
}

/**
 * Can create a GridOnlineInterpolator (reuse NaiveOnlineInterpolator's processBeat logic)
 */

export class NaiveOnlineInterpolator extends OnlineInterpolator {
    /**
     * Naive in the sense that it only uses the latest two beat onsets to quantize notes
     * No graphical model post processing.
     */
    private beatTimes: number[] = [];
    private structuredNotes: StructuredNote[] = []; // The complete list of score notes
    private activeNotes = new Map<number, {
        startTime: number;
        structuredId: string;
    }>();

    private currentMeasureNumber = 1;
    private currentMeasureQuarterOffset = 0;
    private lastMeasureShiftTime = -1;

    private readonly quantLevel = 0.25;

    processBeat(
        beatTime: number,
        isDownbeat: boolean,
        midiSegmentEvents: RawMidiEvent[]
    ): StructuredNote[] {
        // Loop through each MIDI event and quantize its onset (both note-on, note-off)
        const sortedMIDI = [...midiSegmentEvents].sort((a, b) => a.timestamp - b.timestamp)
        const prevBeatTime = this.beatTimes.length > 0 ? this.beatTimes[this.beatTimes.length - 1] : midiSegmentEvents[0].timestamp

        // Build beat grid, quantize according to current beat grid
        const beatGrid = this.buildBeatGrid(prevBeatTime, beatTime)
        if (!beatGrid || beatGrid.length < 1) {
            console.warn("beatGrid absent or contains less than one elemnts! This is a bug")
            return [];
        }

        const EPS = 30;
        const firstBeat = beatGrid[0];
        const lastBeat = beatGrid[beatGrid.length - 1];
        let measureShiftedThisNote = false;

        // console.debug("MIDI events in this block:", midiSegmentEvents, "beatTimes:", this.beatTimes)

        for (const event of sortedMIDI) {
            const t = event.timestamp;
            const isOnBeat = event.beatType != 'n'
            const isOnDownbeat = event.beatType == 'db'

            // Ensure event is inside grid bounds (allow small deviation)
            if (t + EPS < firstBeat || t - EPS > lastBeat) {
                console.warn("Interpolate note position but event outside of block. Skipping...", t, firstBeat, lastBeat)
                continue;
            }

            // 1. Find beat interval containing this event
            let gridIndex = -1; // Position in the beat grid (-> n beats)
            let gridBeatShift = 0; // Sometimes a new measure starts in middle of the beatGrid. In such case we advance measure and set quarter note offset to 0

            for (let i = 0; i < beatGrid.length - 1; i++) {
                const start = beatGrid[i];
                const end = beatGrid[i + 1];
                if (t >= start - EPS && t < end + EPS) {
                    gridIndex = i;
                    break;
                }
            }
            if (beatGrid.length == 1) { gridIndex = 0 }

            if (gridIndex === -1) {
                console.warn("Cannot find beat index for event:", event)
                continue;
            }

            // 2. Handle measure break (do not allow one measure to have more than MAX_QUARTER)
            const isChordWithLastShift = Math.abs(beatTime - this.lastMeasureShiftTime) < CHORD_THRES;

            if (this.currentMeasureQuarterOffset + gridIndex - gridBeatShift > MAX_QUARTER_MEASURE) {
                // quarterIndex should be: 0 + (quarteroffset + gridIndex - MAX_QUARTER) = gridIndex - gridBeatShift
                // gridBeatShift = MAX_QUARTER - quarteroffset
                gridBeatShift = gridIndex;  // gridIndex should either says the same or increment by 1 
                this.currentMeasureNumber += 1
                this.currentMeasureQuarterOffset = 0
            }
            else if (isOnDownbeat && !isChordWithLastShift) {
                // Consecutive downbeat predicted, meaning all notes in midiSegment are on downbeat
                if (beatGrid.length != 1) {
                    console.warn("Processing consecutive downbeat but multiple beat:", beatGrid, 'beatTimes:', this.beatTimes)
                }
                this.currentMeasureNumber += 1;
                this.currentMeasureQuarterOffset = 0;
                this.lastMeasureShiftTime = beatTime;
                measureShiftedThisNote = true;

                // REVISION LOGIC: 
                // If a downbeat is found, check if we previously added notes 
                // (within CHORD_THRES) that should actually belong to this new measure.
                this.reviseRecentNotes(beatTime);
            }

            const intervalStart = beatGrid[gridIndex];
            const intervalEnd = beatGrid.length > 1 ? beatGrid[gridIndex + 1] : intervalStart;
            const intervalDuration = intervalEnd - intervalStart;

            // 3. Compute position inside this beat
            const relative = intervalDuration == 0 ? 0 : (t - intervalStart) / intervalDuration;

            // 4. Quantize inside beat
            const quantizedInBeat = this.quantize(relative);
            if (event.type == 'on' && (isOnDownbeat || isOnBeat) && (quantizedInBeat != 1 && quantizedInBeat != 0)) {
                console.warn("Onbeat notes should have quantized position = 0 or 1:", event, 'relative:', relative)
            }

            // 5. Convert to position relative to first beat
            const q = gridIndex - gridBeatShift + quantizedInBeat;
            // console.debug("Process midi", event, "t:", t, 'beat grid:', beatGrid, "quantized q:", q, 'grididx:', gridIndex, 'relative:', relative)

            if (event.type === 'on') {
                this.handleNoteOn(event, q, isOnBeat, isOnDownbeat);
            } else {
                this.handleNoteOff(event, q);
            }
        }

        this.currentMeasureQuarterOffset += beatGrid.length - 1; // case when chord:

        this.beatTimes.push(beatTime);
        if (this.beatTimes.length > INTERPOLATE_LEN) {
            this.beatTimes.shift();
        }

        return this.structuredNotes;
    }

    reset() {
        this.activeNotes = new Map<number, {
            startTime: number;
            structuredId: string;
        }>();
        this.structuredNotes = []
        this.beatTimes = []
        this.currentMeasureNumber = 1;
        this.currentMeasureQuarterOffset = 0;
    }

    /**
    * Revises notes added very recently (within CHORD_THRES) to move them
    * to the new measure at onset 0 if they are part of a downbeat chord.
    */
    private reviseRecentNotes(downbeatTime: number) {
        console.debug("Revise recent notes")
        for (let i = this.structuredNotes.length - 1; i >= 0; i--) {
            const note = this.structuredNotes[i];
            // Extract timestamp from ID (format: "timestamp-pitch")
            const noteTimestamp = parseFloat(note.id.split('-')[0]);

            if (Math.abs(downbeatTime - noteTimestamp) < CHORD_THRES) {
                // This note belongs to the chord that was just identified as a downbeat
                note.measure = this.currentMeasureNumber;
                note.onset = 0;
            } else if (downbeatTime - noteTimestamp > CHORD_THRES * 1.5) {
                // Too far back, stop searching
                break;
            }
        }
    }

    private buildBeatGrid(prevBeatTime: number, currBeatTime: number): number[] {
        // Naive quantization (no FP/FN processing)
        if (Math.abs(prevBeatTime - currBeatTime) < CHORD_THRES) {
            return [currBeatTime]
        }
        return [prevBeatTime, currBeatTime]
    }

    private quantize(v: number): number {
        return Math.round(v / this.quantLevel) * this.quantLevel; // round to floor, prevent going to the next beat unless within ESP deviation
    }

    private handleNoteOn(event: RawMidiEvent, onsetInBeat: number, isOnBeat: boolean, isOnDownbeat: boolean) {
        const id = `${event.timestamp}-${event.pitch}`;

        const note: StructuredNote = {
            id,
            pitch: event.pitch,
            onset: isOnDownbeat ? 0 : this.currentMeasureQuarterOffset + onsetInBeat,
            duration: 0.5,
            staff: event.pitch > 60 ? 1 : 2,
            voice: 1,
            measure: this.currentMeasureNumber,
            isOnBeat: isOnBeat || isOnDownbeat,
            offlineFix: false
        };

        this.structuredNotes.push(note);

        this.activeNotes.set(event.pitch, {
            startTime: event.timestamp,
            structuredId: id
        });
    }

    private handleNoteOff(event: RawMidiEvent, onsetInBeat: number) {
        const active = this.activeNotes.get(event.pitch);
        if (!active) return;

        const note = this.structuredNotes.find(n => n.id === active.structuredId);
        if (!note) return;

        // TODO update duration with actual event onset / offset score time
        note.duration = 4 * (this.currentMeasureNumber - note.measure) - note.onset + this.currentMeasureQuarterOffset + onsetInBeat

        this.activeNotes.delete(event.pitch);
    }
}



function mean(arr: number[]): number {
    if (arr.length === 0) {
        return NaN; // Return NaN or handle the empty array case as needed
    }

    const sum = arr.reduce((accumulator, currentValue) => accumulator + currentValue, 0);

    return sum / arr.length;
}


export class GraphicalOnlineInterpolator {
    private beatTimes: number[] = [];
    private structuredNotes: StructuredNote[] = [];
    private activeNotes = new Map<number, {
        startTime: number;
        structuredId: string;
    }>();

    private currentMeasureNumber = 1;
    private currentMeasureQuarterOffset = 0;

    private readonly quantLevel = 0.25;

    processBeat(
        beatTime: number,
        isDownbeat: boolean,
        midiSegmentEvents: RawMidiEvent[]
    ): StructuredNote[] {
        /**
         * Given two consecutive latest beat activations, interpolate and quantize MIDI events in between
         * - Note-on events: create new StructuredNote with quantized onset and a dummy duration value. Regsiter to active note map
         * - Note-off events: find the previous corresponding note-on event and update its mapped StructuredNote's duration
         * 
         * @param beatTime latest beat time
         * @param midiSegmentEvents RawMidiEvents in between the latest two predicted beats: (prev_beat, curr_beat]
         */
        if (this.beatTimes.length > 0) {
            // TODO: not prevBeat. Try first group beats (e.g. ±70ms) then interpolate.
            this.interpolateBetweenBeats(beatTime, midiSegmentEvents, isDownbeat);
            this.currentMeasureQuarterOffset += 1;

            if (isDownbeat || this.currentMeasureQuarterOffset >= 4) {
                this.currentMeasureNumber++;
                this.currentMeasureQuarterOffset = 0;
            }
        }

        this.beatTimes.push(beatTime);
        if (this.beatTimes.length > INTERPOLATE_LEN) {
            this.beatTimes.shift();
        }

        return this.structuredNotes;
    }

    private groupBeats(beatTimes: number[]): number[] {
        if (beatTimes.length === 0) return [];

        const sorted = [...beatTimes].sort((a, b) => a - b);
        const grouped: number[] = [];

        let cluster: number[] = [sorted[0]];

        for (let i = 1; i < sorted.length; i++) {
            const dt = sorted[i] - sorted[i - 1];

            if (dt <= CHORD_THRES) {
                cluster.push(sorted[i]);
            } else {
                // finalize previous cluster
                grouped.push(mean(cluster));
                cluster = [sorted[i]];
            }
        }

        // finalize last cluster
        grouped.push(mean(cluster));

        return grouped;
    }

    private buildBeatGrid(): number[] | null {
        const cleaned = this.groupBeats(this.beatTimes);
        if (cleaned.length < 2) return null;

        // const period = this.estimateBeatPeriod(cleaned);
        // if (!period) return null;

        const last = cleaned[cleaned.length - 1];
        const grid: number[] = [];

        // generate backward grid aligned to last beat
        // for (let i = this.nBeatIntplt; i >= 0; i--) {
        // grid.push(last - i * period);
        // }

        return grid;
    }

    private interpolateBetweenBeats(
        currBeatTime: number,
        midiEvents: RawMidiEvent[],
        isDownbeat: boolean
    ) {
        /**
         * Interpolate and quantize MIDI notes given predicted beat times.
         * 1. Deal with beat false positive / false negative
         * - FN: missed a beat between prevBeat and currBeat
         * - FP: multiple false beat predicted
         * 
         * 2. Use cleaned beat times to quantize midi events (both note on and note off)
         * @param currBeatTime last predicted beat's corresponding event.timestamp
         * @param midiEvents all midiEvents in between the last two consecutive beats (or till the first ever beat)
         */

        let prevPredBeatTime = this.beatTimes.length == 0 ? currBeatTime : this.beatTimes[this.beatTimes.length - 1]
        const delta = currBeatTime - prevPredBeatTime;
        const beatGrid = this.buildBeatGrid();

        if (currBeatTime - this.beatTimes[this.beatTimes.length - 2] <= CHORD_THRES) {
            // 1. check if current beat is within 70ms from prev beat (assume chord)
        } else {
            // 2. group beats according to IOI. Then, use history to interpolate presence of FN
        }

        // 3. handle potential FP
        // const beatDuration = currBeatTime - prevBeat;
        // for (const event of midiEvents) {
        //     const relative = (event.timestamp - prevBeat) / beatDuration;
        //     const q = this.quantize(relative);

        //     if (event.type === 'on') {
        //         this.handleNoteOn(event, q);
        //     } else {
        //         this.handleNoteOff(event, q);
        //     }
        // }
    }

    private quantize(v: number): number {
        return Math.round(v / this.quantLevel) * this.quantLevel;
    }

    private handleNoteOn(event: RawMidiEvent, onsetInBeat: number) {
        const id = `${event.timestamp}-${event.pitch}`;

        const note: StructuredNote = {
            id,
            pitch: event.pitch,
            onset: this.currentMeasureQuarterOffset + onsetInBeat,
            duration: this.quantLevel,
            staff: event.pitch < 60 ? 2 : 1,
            voice: 1,
            measure: this.currentMeasureNumber,
            isOnBeat: false,
            offlineFix: false
        };

        this.structuredNotes.push(note);

        this.activeNotes.set(event.pitch, {
            startTime: event.timestamp,
            structuredId: id
        });
    }

    private handleNoteOff(event: RawMidiEvent, onsetInBeat: number) {
        const active = this.activeNotes.get(event.pitch);
        if (!active) return;

        const note = this.structuredNotes.find(n => n.id === active.structuredId);
        if (!note) return;

        // TODO improve with smoothed tempo
        note.duration = 1.0; // placeholder

        this.activeNotes.delete(event.pitch);
    }
}