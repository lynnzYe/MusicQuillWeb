import { RawMidiEvent } from "../types/types";



export function getMidiID(event: RawMidiEvent) {
    return `${event.timestamp}-${event.pitch}`;
}