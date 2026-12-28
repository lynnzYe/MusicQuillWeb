import { RawMidiEvent, BeatPoint } from "../types/types";


// TODO: maybe a more robust way of handling MIDI id. This only work for single keyboard.
export function getMidiID(event: RawMidiEvent) {
    return `${event.timestamp}-${event.pitch}`;
}

export function createBpointID(midiEvent: RawMidiEvent) {
    return getMidiID(midiEvent)
}

export const METER_TO_TACTUS: Record<number, Record<number, number>> = {
    // Lookup table for Tactus counts based on time signature (our **definition** of tactus for different meters)
    2: { 1: 1, 2: 4, 3: 3, 4: 4 },
    4: { 1: 1, 2: 4, 3: 3, 4: 4, 5: 5, 6: 2, 8: 4 },
    8: { 3: 1, 4: 4, 5: 5, 6: 2, 8: 4, 9: 3, 12: 4 },
    16: { 6: 2, 8: 2, 9: 3, 12: 4, 16: 4, 24: 4 }
};

export const ONLINE_METER_TO_TACTUS: Record<number, Record<number, number>> = {
    // Decreased resolution to alleviate Online MBT octave error
    2: { 1: 1, 2: 2, 3: 3, 4: 4 },
    4: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 2, 8: 4 },
    8: { 3: 1, 4: 2, 5: 5, 6: 2, 8: 4, 9: 3, 12: 4 },
    16: { 6: 2, 8: 2, 9: 3, 12: 4, 16: 4, 24: 4 }
};

export function assert(condition: boolean, message: string | null = null): asserts condition {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}


export function calBeatPointDistance(bp1: BeatPoint, bp2: BeatPoint) {
    if (bp1._globalTactus == null || bp2._globalTactus == null) {
        console.warn("trying to calculate beat point distance without _globalTactus info")
        return 0
    }
    const tatumDiff = (bp2.tatum - bp1.tatum) / 24

    return Math.abs(bp2._globalTactus - bp1._globalTactus + tatumDiff)
}


export class Tqdm {
    private startTime: number;
    private lastTime: number;
    private lastIter: number;

    constructor() {
        this.startTime = performance.now();
        this.lastTime = this.startTime;
        this.lastIter = 0;
    }

    reset() {
        this.startTime = performance.now();
        this.lastTime = this.startTime;
        this.lastIter = 0;
    }

    update(current: number, total: number) {
        const now = performance.now();

        const elapsed = (now - this.startTime) / 1000;
        const deltaTime = (now - this.lastTime) / 1000;
        const deltaIter = current - this.lastIter;

        const progress = (current / total) * 100;

        const itPerSecInst = deltaIter / (deltaTime + 1e-8);
        const itPerSecAvg = current / (elapsed + 1e-8);

        const timePerStep = deltaTime / (deltaIter + 1e-8); // seconds
        const msPerStep = timePerStep * 1000;

        const remaining = (total - current) / (itPerSecAvg + 1e-8);

        this.lastTime = now;
        this.lastIter = current;

        return `|${"#".repeat(Math.floor(progress / 5))}${"-".repeat(20 - Math.floor(progress / 5))}| ` +
            `${progress.toFixed(0)}% [${current}/${total}, ` +
            `${itPerSecInst.toFixed(1)} it/s, ` +
            `${msPerStep.toFixed(2)} ms/step, ` +
            `elapsed: ${elapsed.toFixed(3)}s, ` +
            `eta: ${remaining.toFixed(1)}s]`;
    }
}