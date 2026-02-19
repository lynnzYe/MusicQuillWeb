// interpolator.ts

import { Measure, RawMidiEvent, StructuredNote } from '../types/types';

const INTERPOLATE_LEN = 8;
const CHORD_THRES = 110; // a bit higher than MIR convention to resolve frequent beat prediction
const MAX_QUARTER_MEASURE = 4; // If no downbeat predicted, measure will increase forever. Not ideal.
const QUANTIZE_LEVEL = 0.25;

// TODO sometimes the interpolator separates two nearby beats to different measures/positions, some weird bug with shift measure?


/**
 * Converts a flat array of StructuredNotes into grouped Measures,
 * using predicted beats to calculate dynamic time signatures and strictly
 * clipping durations to avoid overlap and boundary violations.
 */
export function convertStructuredNotesToMeasures(
    structNotes: StructuredNote[],
    cleanupRest: boolean = true
): Measure[] {
    if (structNotes.length === 0) {
        return [{ number: 1, notes: [], timeSignature: [4, 4], keySignature: 0 }];
    }

    // 1. Group notes by their assigned measure number
    const measureMap = new Map<number, StructuredNote[]>();
    for (const note of structNotes) {
        if (!measureMap.has(note.measure)) measureMap.set(note.measure, []);
        measureMap.get(note.measure)!.push(note);
    }

    const sortedMeasureNumbers = Array.from(measureMap.keys()).sort((a, b) => a - b);
    const measures: Measure[] = [];

    for (let i = 0; i < sortedMeasureNumbers.length; i++) {
        const mNum = sortedMeasureNumbers[i];
        const rawNotes = measureMap.get(mNum)!;

        // 2. Infer Time Signature from beat labels
        const beatNotes = rawNotes.filter(n => n.midiEvent && n.midiEvent.beatType !== 'n');

        let inferredBeats = 4; // Default to 4
        if (beatNotes.length > 0) {
            const maxBeatOnset = Math.max(...beatNotes.map(n => n.onset));
            inferredBeats = Math.round(maxBeatOnset) + 1;
        } else {
            // Fallback to content-based extent if no beats were specifically predicted
            const maxExtent = rawNotes.reduce((max, n) => Math.max(max, n.onset + n.duration), 0);
            inferredBeats = Math.max(1, Math.ceil(maxExtent));
        }

        // Clamp to a reasonable range
        inferredBeats = Math.min(MAX_QUARTER_MEASURE, Math.max(1, inferredBeats));

        // 3. Apply strict clipping heuristics
        const cleanedNotes = applyScoreHeuristics(rawNotes, inferredBeats, cleanupRest);

        measures.push({
            number: mNum,
            notes: cleanedNotes,
            timeSignature: [inferredBeats, 4],
            keySignature: 0
        });
    }
    // console.debug("Mm:", measures)
    return measures;
}

/**
 * Heuristic cleanup for transcription aesthetics:
 * 1. Clips durations so they never exceed the next note's onset in the same staff/voice.
 * 2. Clips durations and onsets to stay within the inferred measure boundary.
 */
function applyScoreHeuristics(notes: StructuredNote[], measureLength: number, cleanupRest: boolean = false): StructuredNote[] {
    // Sort primarily by staff and onset for sequential processing
    const sorted = notes.map(n => ({ ...n })).sort((a, b) => {
        if (a.staff !== b.staff) return a.staff - b.staff;
        if (a.voice !== b.voice) return a.voice - b.voice;
        return a.onset - b.onset;
    });

    const result: StructuredNote[] = [];

    // Group notes by staff-voice keys for sequential duration capping
    const grouped: Record<string, StructuredNote[]> = {};
    for (const note of sorted) {
        const key = `${note.staff}-${note.voice || 1}`;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(note);
    }

    for (const key in grouped) {
        const voiceNotes = grouped[key];
        for (let i = 0; i < voiceNotes.length; i++) {
            const curr = voiceNotes[i];

            // A. Ensure onset is within bounds
            if (curr.onset >= measureLength) {
                curr.onset = Math.max(0, measureLength - 0.25);
            }

            // 2. Find the next onset in this voice that is strictly greater than current onset
            // This ensures that all notes in a chord have the same 'availableSpace' relative to the next event.
            let nextOnset = measureLength;
            for (let j = 0; j < voiceNotes.length; j++) {
                // Use a small epsilon to safely handle floating point precision
                if (voiceNotes[j].onset > curr.onset + 0.01) {
                    if (voiceNotes[j].onset < nextOnset) {
                        nextOnset = voiceNotes[j].onset;
                    }
                }
            }

            const availableSpace = nextOnset - curr.onset;

            // Quantize current duration to the 16th grid (0.25)
            curr.duration = Math.round(curr.duration * 4) / 4;

            if (cleanupRest) {
                const gap = availableSpace - curr.duration;
                // If the gap is small (<= 0.5 quarters, which covers 8th and 16th rests), 
                // extend the note to meet the next note's onset.
                if (gap > 0 && gap <= 0.51) {
                    curr.duration = availableSpace;
                }
            }

            // Final safety clamp: duration shouldn't exceed available space
            if (curr.duration > availableSpace + 0.01) {
                curr.duration = Math.max(0.25, Math.round(availableSpace * 4) / 4);
            }

            // Ensure minimum duration of a 16th note
            if (curr.duration <= 0) curr.duration = 0.25;

            result.push(curr);
        }
    }
    // Secondary sort to ensure output order matches staff and onset
    return result.sort((a, b) => (a.staff - b.staff) || (a.onset - b.onset));
}


export abstract class OnlineInterpolator {
    processBeat(beatTime: number,
        midiSegmentEvents: RawMidiEvent[],
        cleanupRest?: boolean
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
    private beatTimes: number[] = [];
    private structuredNotes: StructuredNote[] = [];
    private activeNotes = new Map<number, { startTime: number; structuredId: string }>();

    private currentMeasureNumber = 1;
    private currentMeasureQuarterOffset = 0;
    private lastMeasureShiftTime = -1000;

    private readonly quantLevel = QUANTIZE_LEVEL;

    processBeat(
        beatTime: number,
        midiSegmentEvents: RawMidiEvent[]
    ): StructuredNote[] {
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
                    this.reviseRecentNotes(t);
                }
            }

            // 4. Calculate onset relative to the (potentially just reset) measure
            const onset = this.currentMeasureQuarterOffset + gridIndex + quantizedInBeat;
            const isOnBeat = event.beatType === 'db' || event.beatType === 'b' || quantizedInBeat === 0;

            if (event.type === 'on') {
                this.handleNoteOn(event, onset);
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

        return this.structuredNotes;
    }

    private buildBeatGrid(prevBeatTime: number, currBeatTime: number): number[] {
        if (Math.abs(prevBeatTime - currBeatTime) < CHORD_THRES) {
            return [currBeatTime];
        }
        return [prevBeatTime, currBeatTime];
    }

    private handleNoteOn(event: RawMidiEvent, onset: number) {
        const id = `${event.timestamp}-${event.pitch}`;
        const note: StructuredNote = {
            id,
            pitch: event.pitch,
            onset: Math.max(0, Math.round(onset * 4) / 4),
            duration: 0.5,
            staff: event.handType == null ? (event.pitch >= 60 ? 1 : 2) :
                (event.handType == 'treble' ? 1 : 2),
            voice: 1,
            measure: this.currentMeasureNumber,
            midiEvent: event,
            offlineFix: false
        };
        this.structuredNotes.push(note);
        this.activeNotes.set(event.pitch, { startTime: event.timestamp, structuredId: id });
    }

    private handleNoteOff(event: RawMidiEvent, onsetAtOff: number) {
        const active = this.activeNotes.get(event.pitch);
        if (!active) return;

        const note = this.structuredNotes.find(n => n.id === active.structuredId);
        if (note) {
            const absoluteOnsetAtOff = (this.currentMeasureNumber * MAX_QUARTER_MEASURE) + onsetAtOff;
            const absoluteOnsetAtStart = (note.measure * MAX_QUARTER_MEASURE) + note.onset;
            const duration = absoluteOnsetAtOff - absoluteOnsetAtStart;
            note.duration = Math.max(QUANTIZE_LEVEL, Math.round(duration * 4) / 4);
        }
        this.activeNotes.delete(event.pitch);
    }

    private reviseRecentNotes(downbeatTime: number) {
        for (let i = this.structuredNotes.length - 1; i >= 0; i--) {
            const note = this.structuredNotes[i];
            const noteTimestamp = parseFloat(note.id.split('-')[0]);
            if (Math.abs(downbeatTime - noteTimestamp) < CHORD_THRES) {
                note.measure = this.currentMeasureNumber;
                note.onset = 0;
                note.offlineFix = true;
            } else if (downbeatTime - noteTimestamp > CHORD_THRES * 1.5) {
                break;
            }
        }
    }

    reset() {
        this.activeNotes.clear();
        this.structuredNotes = [];
        this.beatTimes = [];
        this.currentMeasureNumber = 1;
        this.currentMeasureQuarterOffset = 0;
        this.lastMeasureShiftTime = -1000;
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

    private readonly quantLevel = QUANTIZE_LEVEL;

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
            midiEvent: event,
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