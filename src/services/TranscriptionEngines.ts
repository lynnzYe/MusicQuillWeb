import { BEAT_THRES, DOWNBEAT_THRES } from '../model/OnlineMBT';
import { RawMidiEvent, BeatPoint, ModelStatus } from '../types/types';
import { OnlineBeatInterpolator, DurUpdateDict } from './OnlineInterpolator';
import OnlineMBT from '../model/OnlineMBT';
import OfflineMBT from '../model/OfflineMBT';
import { HandSeparator } from '../model/HandSeparator';
import { createBpointID } from '../util/util';
import { DO_NOT_USE_OR_YOU_WILL_BE_FIRED_EXPERIMENTAL_KEY_TYPES } from 'react';

export const emptyMeasure =
{
    measures: JSON.parse(JSON.stringify([{
        number: 1,
        notes: [],
        timeSignature: [4, 4],
        keySignature: 0
    }]))
};

// --- REALTIME ENGINE (Fast, Stateful) ---
export class RealtimeEngine {
    private beatTracker: OnlineMBT;
    private handSeparator: HandSeparator;
    private beatInterpolator: OnlineBeatInterpolator;

    private beatProbs: number[] = [];
    private downbeatProbs: number[] = [];
    private currentBlockMidi: RawMidiEvent[] = [];

    constructor() {
        this.beatTracker = new OnlineMBT();
        this.handSeparator = new HandSeparator();
        this.beatInterpolator = new OnlineBeatInterpolator();
    }

    async init(): Promise<ModelStatus[]> {
        const stats: ModelStatus[] = [];
        try {
            await this.beatTracker.init();
            stats.push({ name: 'OnlineMBT', passedTest: true, enabled: true });
        } catch (e) {
            stats.push({ name: 'OnlineMBT', passedTest: false, enabled: false });
        }
        stats.push({ name: 'OnlineHandSeparator', passedTest: true, enabled: true });
        return stats;
    }

    reset() {
        this.beatProbs = [];
        this.downbeatProbs = [];
        this.currentBlockMidi = [];
        this.beatTracker.reset();
        this.handSeparator.reset();
        this.beatInterpolator.reset();
    }

    async processOnline(event: RawMidiEvent): Promise<{ newBeatPoints: BeatPoint[], beatProb: number, downbeatProb: number } | null> {
        this.currentBlockMidi.push(event); // Push whatever event received - contains note-on, off, cc. 
        if (event.type !== 'on') return null; // Update per each beat predicted (should be fairly frequent)

        // 1. Predict Beat & Hand (only for note-on event)
        const [beatProb, downbeatProb] = await this.beatTracker.track(event.timestamp / 1000, event.pitch, event.velocity);
        this.beatProbs.push(beatProb);
        this.downbeatProbs.push(downbeatProb);

        event.beatType = (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) ? (downbeatProb > DOWNBEAT_THRES ? 'db' : 'b') : 'n';
        event.handType = this.handSeparator.classify(event.pitch);

        // 2. If beat detected, process block and return BeatPoints (light weight)
        if (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) {
            const newBeatPoints = this.beatInterpolator.processBeat(event.timestamp, this.currentBlockMidi);
            this.currentBlockMidi = []; // Reset block after yielding
            return { newBeatPoints, beatProb, downbeatProb };
        }

        return { newBeatPoints: [], beatProb, downbeatProb }; // No beat yet
    }

    async processOnlineWithSync(event: RawMidiEvent): Promise<{ newBeatPoints: BeatPoint[], durUpdateDict: DurUpdateDict, beatProb: number, downbeatProb: number } | null> {
        this.currentBlockMidi.push(event); // Push whatever event received - contains note-on, off, cc. 
        if (event.type !== 'on') return null; // Update per each beat predicted (should be fairly frequent)

        // 1. Predict Beat & Hand (only for note-on event)
        const [beatProb, downbeatProb] = await this.beatTracker.track(event.timestamp / 1000, event.pitch, event.velocity);
        this.beatProbs.push(beatProb);
        this.downbeatProbs.push(downbeatProb);

        event.beatType = (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) ? (downbeatProb > DOWNBEAT_THRES ? 'db' : 'b') : 'n';
        event.handType = this.handSeparator.classify(event.pitch);

        // 2. If beat detected, process block and return BeatPoints (light weight)
        if (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES) {
            const beatPointSync = this.beatInterpolator.processBeatWithSync(event.timestamp, this.currentBlockMidi);
            this.currentBlockMidi = []; // Reset block after yielding
            return {
                newBeatPoints: beatPointSync.beatPoints,
                durUpdateDict: beatPointSync.durUpdate,
                beatProb, downbeatProb
            };
        }

        return { newBeatPoints: [], durUpdateDict: {}, beatProb, downbeatProb }; // No beat yet
    }

    async dispose() {
        await this.beatTracker.dispose()
    }
}

// --- REFINE ENGINE (Heavy, Stateless context-based) ---
export class RefineEngine {
    private bpTracker: OfflineMBT;

    constructor() {
        this.bpTracker = new OfflineMBT();
    }

    async init(): Promise<ModelStatus[]> {
        try {
            await this.bpTracker.init();
            return [{ name: 'OfflineMBT', passedTest: true, enabled: true }];
        } catch (e) {
            return [{ name: 'OfflineMBT', passedTest: false, enabled: false }];
        }
    }

    async processOffline(midiSeq: RawMidiEvent[], pastBeatPoints: BeatPoint[], targetNoteCount: number): Promise<BeatPoint[]> {
        // 1. Prepare context tokens
        const contextTokens = this.bPointToTokens(pastBeatPoints);

        // 2. Tokenize new events
        const tokens = this.bpTracker.tokenizer.tokenizeDt(midiSeq);
        // console.debug("offline midi tokens:", tokens)

        // 3. Predict
        const generated = await this.bpTracker.predict(tokens, targetNoteCount, contextTokens);

        // 4. Decode
        const beatPhase = this.bpTracker.tokenizer.decodeBeat(generated);
        const newBeatPhases = beatPhase.slice(contextTokens.length / 2, contextTokens.length / 2 + targetNoteCount);
        // console.debug("pred beat token", generated, 'beatphase', beatPhase)
        // console.debug("slice new:", contextTokens.length / 2, contextTokens.length / 2 + targetNoteCount)
        // console.debug("sliced beat phase", newBeatPhases)

        // 5. Map back to BeatPoints
        // console.debug("midi seq:", midiSeq)
        const targetMidiSeq = midiSeq.slice(pastBeatPoints.length, Math.min(pastBeatPoints.length + targetNoteCount, midiSeq.length));
        // console.debug("target midi seq:", targetMidiSeq, midiSeq.length - targetNoteCount)
        return this.beatPhaseToBeatPoints(targetMidiSeq, newBeatPhases);
    }

    private bPointToTokens(beatPoints: BeatPoint[]): number[] {
        if (beatPoints.length === 0) return [];
        const beatPhase: number[][] = beatPoints.map(bp => [bp.tactus, bp.tatum]);
        return this.bpTracker.tokenizer.tokenizeBeat(beatPhase);
    }

    private beatPhaseToBeatPoints(midiseq: RawMidiEvent[], beatPhase: number[][]): BeatPoint[] {
        return midiseq.map((midiEvent, index) => ({
            id: createBpointID(midiEvent), // Should result in the same ID as online BPoint's
            timestamp: midiEvent.timestamp,
            tactus: beatPhase[index][0],
            tatum: beatPhase[index][1],
            isAnchor: !!midiEvent.isDbtGuide,
            midiPtr: midiEvent,
            isOnline: false,
        }));
    }

    async dispose() {
        await this.bpTracker.dispose()
    }
}