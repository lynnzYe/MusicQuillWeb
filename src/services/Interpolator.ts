// interpolator.ts

import { Measure, RawMidiEvent, StructuredNote } from '../types/types';
import { INTERPOLATE_LEN, CHORD_THRES, MAX_QUARTER_MEASURE, QUANTIZE_LEVEL } from '../types/music'
import { getMidiID } from '../util/util'
// TODO sometimes the interpolator separates two nearby beats to different measures/positions, some weird bug with shift measure?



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
        console.debug("midi segment looks like", midiSegmentEvents)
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
            measure: this.currentMeasureNumber,
            midiEvent: event,
            offlineFix: false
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
            const absoluteOnsetAtStart = (note.measure * MAX_QUARTER_MEASURE) + note.onset;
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
        this.beatTimes = [];
        this.currentMeasureNumber = 1;
        this.currentMeasureQuarterOffset = 0;
        this.lastMeasureShiftTime = -1000;
    }
}

class OfflineInterpolator {
    /**
     * Offline Interpolator: receive beat phase information, update structured notes in place
     * 
     */
}