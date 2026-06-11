import { estimateGlobalKeySignature } from '../model/KeyFinder';
import { RawMidiEvent, BeatPoint, ScoreState, ModelStatus } from '../types/types';
import { assert, getMidiID } from '../util/util';
import { beatPointsToMeasure, bpMeasureToScoreMeasures, measureToScoreState } from './BeatPointToScore';
import { DurUpdateDict } from './OnlineInterpolator';

const REFINE_DBT_BUFFER_COUNT = 20;
const SHIFT_ENCODER_NOTE_COUNT = 32;
const LOOKAHEAD_NOTE_COUNT = 16;
const OFFLINE_CTX_MAX_LEN = 32;

export class TranscriptionManager {
    private fastWorker: Worker;
    private heavyWorker: Worker;

    // Global State (Source of Truth)
    private rawOnsetEvents: RawMidiEvent[] = []; // Ever-increasing list of onset events, cleared upon reset
    private rawOnsetMap: Map<string, RawMidiEvent> = new Map<string, RawMidiEvent>()
    private beatPoints: BeatPoint[] = []; // Needs to be updated as duration gets updated from FastWorker
    private beatPointMap: Map<string, BeatPoint> = new Map<string, BeatPoint>(); // Needs to be updated as duration gets updated from FastWorker

    // Refinement Triggers
    private offlinePtr = 0;
    private pendingNoteCount = 0;
    private pendingDownbeatCount = 0;
    private enableOffline = true; // If change this, need to also update TranscriptionEngines Init's default loading option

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
            this.rawOnsetMap.set(getMidiID(event), event)
            this.pendingNoteCount++;
        }
        if (event.type === 'off') {
            // note off also sent to fastWorker - appended to MIDI block for duration update.
        }
        if (event.type === 'cc') {
            console.info("Controller event received, but downbeat handling not yet implemented due to major refactor")
            return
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

        let hasChanges = false; // Whether to trigger score repaint
        // 1. Process New Points
        if (data.newBeatPoints && data.newBeatPoints.length > 0) {
            data.newBeatPoints.forEach((bp: BeatPoint) => {
                if (bp.midiPtr) {
                    const originalMidi = this.rawOnsetMap.get(getMidiID(bp.midiPtr));
                    if (originalMidi) {
                        assert(originalMidi.type == bp.midiPtr.type)
                        assert(originalMidi.pitch == bp.midiPtr.pitch)
                        assert(originalMidi.velocity == bp.midiPtr.velocity)

                        // Update the original MIDI with any new analysis from the worker
                        originalMidi.beatType = bp.midiPtr.beatType;
                        originalMidi.isDbtGuide = bp.midiPtr.isDbtGuide;
                        originalMidi.handType = bp.midiPtr.handType;
                        originalMidi.channel = bp.midiPtr.channel;
                        originalMidi.offTimeStamp = bp.midiPtr.offTimeStamp;
                    }
                }
                this.beatPoints.push(bp);
                if (bp.id) {
                    this.beatPointMap.set(bp.id, bp);
                }
            });
            hasChanges = true;
        }

        // 2. Process Duration Updates for existing points
        if (data.durUpdateDict) {
            for (const [id, update] of Object.entries(data.durUpdateDict as DurUpdateDict)) {
                const existingPoint = this.beatPointMap.get(id);

                if (existingPoint) {
                    // 1. Update the BeatPoint's duration
                    existingPoint.duration = update.duration;

                    // 2. Update the nested RawMidiEvent's offTimeStamp
                    if (existingPoint.midiPtr) {
                        existingPoint.midiPtr.offTimeStamp = update.offTimeStamp;
                        const origMidi = this.rawOnsetMap.get(getMidiID(existingPoint.midiPtr))
                        if (origMidi) {
                            origMidi.offTimeStamp = update.offTimeStamp
                        } else {
                            console.warn("Dur update: cannot find original midi!")
                        }
                    }

                    hasChanges = true;
                } else {
                    console.warn("Did not find existing beatpoint wtih id:", id)
                }
            }
        }

        // Online Inference
        if (hasChanges) {
            // console.debug("Data recieved: ", data)
            this.triggerScoreRepaint();
        }

        // Offline Refinement
        if (this.shouldOfflineRefine()) {
            this.requestOfflineRefinement();
        }
    }

    private handleRefineResult(data: any) {
        const { refinedBeatPoints, startIdx, targetNoteCount } = data;
        // Splice the refined offline predictions back into the main state
        const spliceIndex = startIdx + Math.min(OFFLINE_CTX_MAX_LEN, this.offlinePtr - startIdx);
        this.beatPoints.splice(spliceIndex, targetNoteCount, ...refinedBeatPoints);

        // console.debug("Beat points:, ", this.beatPoints)

        this.offlinePtr += targetNoteCount;
        this.triggerScoreRepaint();
    }

    private shouldOfflineRefine(): boolean {
        if (!this.enableOffline) return false;
        return this.pendingDownbeatCount > REFINE_DBT_BUFFER_COUNT || this.pendingNoteCount > SHIFT_ENCODER_NOTE_COUNT;
    }

    private requestOfflineRefinement() {
        // 1. Reset counters immediately so we don't spam the HeavyWorker
        const totalPendingNoteCount = this.pendingNoteCount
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
        this.pendingNoteCount = totalPendingNoteCount - targetNoteCount // only consume num processed

        const pastBeatPoints = this.beatPoints.slice(startIdx, startIdx + nNoteContext);
        // console.debug("Offline refinement start, slided index:", startIdx, endIdx, 'context:', nNoteContext, 'target count:', targetNoteCount, 'midiseq:', midiSeq, 'past beat points:', pastBeatPoints)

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
        const keySig = estimateGlobalKeySignature(this.rawOnsetEvents) // One global key signature per performance. 
        const scoreMeasures = bpMeasureToScoreMeasures(bpMeasures, keySig);
        const score = measureToScoreState(scoreMeasures);

        this.onScoreUpdate(score);
    }

    public reset() {
        this.rawOnsetEvents = [];
        this.rawOnsetMap.clear();
        this.beatPointMap.clear();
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