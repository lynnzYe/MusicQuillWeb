import { RawMidiEvent, BeatPoint, ScoreState, ModelStatus } from '../types/types';
import { beatPointsToMeasure, bpMeasureToScoreMeasures, measureToScoreState } from './BeatPointToScore';

const REFINE_DBT_BUFFER_COUNT = 4;
const REFINE_BUFFER_NOTE_COUNT = 30;
const LOOKAHEAD_NOTE_COUNT = 10;
const OFFLINE_CTX_MAX_LEN = 64;

export class TranscriptionManager {
    private fastWorker: Worker;
    private heavyWorker: Worker;

    // Global State (Source of Truth)
    private rawOnsetEvents: RawMidiEvent[] = []; // Ever-increasing list of onset events, cleared upon reset
    private beatPoints: BeatPoint[] = [];

    // Refinement Triggers
    private offlinePtr = 0;
    private pendingNoteCount = 0;
    private pendingDownbeatCount = 0;
    private enableOffline = false;

    // React Callback
    public onScoreUpdate?: (scoreState: ScoreState) => void;
    public onBeatProbUpdate?: (beatProb: number, downbeatProb: number, event: RawMidiEvent) => void;
    public onInitDone?: (status: ModelStatus[]) => void;

    constructor() {
        this.fastWorker = new Worker(new URL('../worker/FastWorker.ts', import.meta.url), { type: "module" });
        this.heavyWorker = new Worker(new URL('../worker/HeavyWorker.ts', import.meta.url), { type: "module" });
        this.setupListeners();
    }

    private setupListeners() {
        this.fastWorker.onmessage = (e) => {
            if (e.data.type === 'initDone') {
                if (this.onInitDone) this.onInitDone(e.data.status);
            }
            if (e.data.type === 'realtimeResult') {
                this.handleRealtimeResult(e.data);
            }
        };

        this.heavyWorker.onmessage = (e) => {
            if (e.data.type === 'initDone') {
                if (this.onInitDone) this.onInitDone(e.data.status);
            }
            if (e.data.type === 'refineResult') {
                this.handleRefineResult(e.data);
            }
        };
    }

    public async init() {
        this.fastWorker.postMessage({ type: 'init' });
        this.heavyWorker.postMessage({ type: 'init' });
    }

    public sendMidi(event: RawMidiEvent, hint: boolean = false) {
        if (event.type === 'on') {
            // Quantize beat position for each note on event
            this.rawOnsetEvents.push(event);
            this.pendingNoteCount++;
        }
        if (event.type === 'off') {
            // note off also sent to fastWorker - appended to MIDI block for duration update.
        }
        if (event.type === 'cc') {
            console.info("Controller event received, but downbeat handling not yet implemented due to major refactor")
        }
        this.fastWorker.postMessage({ type: 'transcribeMidi', event, hint });
    }

    private handleRealtimeResult(data: any) {
        if (this.onBeatProbUpdate) {
            this.onBeatProbUpdate(data.beatProb, data.downbeatProb, data.event);
        }
        if (data.downbeatProb >= 0.5) {
            this.pendingDownbeatCount++;
        }

        if (data.newBeatPoints && data.newBeatPoints.length > 0) {
            this.beatPoints.push(...data.newBeatPoints);
            this.triggerScoreRepaint();
        }

        if (this.shouldOfflineRefine()) {
            this.requestOfflineRefinement();
        }
    }

    private handleRefineResult(data: any) {
        const { refinedBeatPoints, startIdx, targetNoteCount } = data;

        // Splice the refined offline predictions back into the main state
        const spliceIndex = startIdx + Math.min(OFFLINE_CTX_MAX_LEN, this.offlinePtr - startIdx);
        this.beatPoints.splice(spliceIndex, targetNoteCount, ...refinedBeatPoints);

        this.offlinePtr += targetNoteCount;
        this.triggerScoreRepaint();
    }

    private shouldOfflineRefine(): boolean {
        if (!this.enableOffline) return false;
        return this.pendingDownbeatCount > REFINE_DBT_BUFFER_COUNT || this.pendingNoteCount > REFINE_BUFFER_NOTE_COUNT;
    }

    private requestOfflineRefinement() {
        // 1. Reset counters immediately so we don't spam the HeavyWorker
        this.pendingNoteCount = 0;
        this.pendingDownbeatCount = 0;

        // 2. Calculate the slice of history to send
        const startIdx = Math.max(0, this.offlinePtr - OFFLINE_CTX_MAX_LEN);
        // Note: Assuming tokenizer.maxNoteCount() logic is known or hardcoded here for bounds
        const maxNotes = 192; // Replace with actual bpTracker tokenizer limit
        const endIdx = Math.min(this.rawOnsetEvents.length, startIdx + maxNotes);

        const midiSeq = this.rawOnsetEvents.slice(startIdx, endIdx);
        const nNoteContext = Math.min(OFFLINE_CTX_MAX_LEN, this.offlinePtr - startIdx);
        const targetNoteCount = Math.max(0, endIdx - LOOKAHEAD_NOTE_COUNT - this.offlinePtr);

        if (targetNoteCount === 0) return;

        const pastBeatPoints = this.beatPoints.slice(startIdx, startIdx + nNoteContext);

        // 3. Dispatch to background thread
        this.heavyWorker.postMessage({
            type: 'refine',
            midiSeq,
            pastBeatPoints,
            targetNoteCount,
            startIdx
        });
    }

    private triggerScoreRepaint() {
        if (!this.onScoreUpdate) return;
        // const copyPoints = structuredClone(this.beatPoints); // This will prevent duration update!!
        const bpMeasures = beatPointsToMeasure(this.beatPoints);
        const scoreMeasures = bpMeasureToScoreMeasures(bpMeasures);
        const score = measureToScoreState(scoreMeasures);

        this.onScoreUpdate(score);
    }

    public reset() {
        this.rawOnsetEvents = [];
        this.beatPoints = [];
        this.offlinePtr = 0;
        this.pendingNoteCount = 0;
        this.pendingDownbeatCount = 0;
        this.fastWorker.postMessage({ type: 'reset' });
    }

    public setOfflineStatus(status: boolean) {
        this.enableOffline = status;
    }

    public dispose() {
        this.fastWorker.postMessage({
            type: 'dispose'
        });
        this.heavyWorker.postMessage({
            type: 'dispose'
        });
    }
}


export class TranscriptionDebugger {
    private beatPoints: BeatPoint[] = [];

    public addBeatPoints(newBeatPoints: BeatPoint[]) {
        this.beatPoints.push(...newBeatPoints);
        return this.triggerScoreRepaint();
    }

    public triggerScoreRepaint() {
        // const copyPoints = structuredClone(this.beatPoints); // This will prevent duration update!!
        const bpMeasures = beatPointsToMeasure(this.beatPoints);
        const scoreMeasures = bpMeasureToScoreMeasures(bpMeasures);
        const score = measureToScoreState(scoreMeasures);

        return score
    }
}