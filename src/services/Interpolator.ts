// interpolator.ts

import { RawMidiEvent, StructuredNote } from '../types/types';

const INTERPOLATE_LEN = 5;

export class OnlineInterpolator {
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
            const prevBeat = this.beatTimes[this.beatTimes.length - 1];
            this.interpolateBetweenBeats(prevBeat, beatTime, midiSegmentEvents);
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

    private interpolateBetweenBeats(
        prevBeat: number,
        currBeat: number,
        midiEvents: RawMidiEvent[]
    ) {
        const beatDuration = currBeat - prevBeat;

        for (const event of midiEvents) {
            const relative = (event.timestamp - prevBeat) / beatDuration;
            const q = this.quantize(relative);

            if (event.type === 'on') {
                this.handleNoteOn(event, q);
            } else {
                this.handleNoteOff(event);
            }
        }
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
            measure: this.currentMeasureNumber
        };

        this.structuredNotes.push(note);

        this.activeNotes.set(event.pitch, {
            startTime: event.timestamp,
            structuredId: id
        });
    }

    private handleNoteOff(event: RawMidiEvent) {
        const active = this.activeNotes.get(event.pitch);
        if (!active) return;

        const note = this.structuredNotes.find(n => n.id === active.structuredId);
        if (!note) return;

        // TODO improve with smoothed tempo
        note.duration = 1.0; // placeholder

        this.activeNotes.delete(event.pitch);
    }
}