import { PIANO_NUM_KEYS } from "../types/music";
// import { MidiBeatSS, testBeatSS } from "./lstm";
import { BeatSSModel, LSTMHiddenState, testBeatSS } from "./lstmOnnx";

// import * as tf from "@tensorflow/tfjs";

export const BEAT_THRES = 0.4;
export const DOWNBEAT_THRES = 0.5;

export const WAIT_TO_DOWNBEAT = 4;

const sigmoid = (x) => 1 / (1 + Math.exp(-x));

let mbtTestPromise: Promise<void> | null = null;

class OnlineMBT {
    private dec: BeatSSModel

    private lastTime: number | null
    private lastBeatPred: number
    private lastDownbeatPred: number
    private lastHidden: LSTMHiddenState

    private isInitializing = false;

    constructor() {
        // Performance state
        this.lastTime = null;
        this.lastBeatPred = 0;
        this.lastDownbeatPred = 0;
        this.lastHidden = null;
    }

    async init() {
        if (this.dec) return; // Already loaded
        if (this.isInitializing) return; // Load in progress
        if (!mbtTestPromise) {
            mbtTestPromise = (async () => {
                // Check globalThis for the flag (Web Worker equivalent of window)
                if (!(globalThis as any)._onlineMBTTestRan) {
                    (globalThis as any)._onlineMBTTestRan = true;
                    await testBeatSS();
                }
            })();
        }
        // if (!window._onlineMBTTestRan) {
        //     window._onlineMBTTestRan = true;
        //     await testBeatSS();
        // }
        this.dec = new BeatSSModel();
        await mbtTestPromise
        await this.dec.init();
        // Warm start
        await this.track(0, 21, 0);
        this.reset();
    }

    /**
     * Track beat in real time.
     * @param time (Must be in seconds!)
     * @param pitch 
     * @param velocity 
     * @param dbHint 
     * @returns 
     */
    async track(time: number, pitch: number, velocity: number, dbHint: boolean = false) {
        // Check inputs
        velocity = velocity === undefined ? 64 : velocity;
        let deltaTime = this.lastTime === null ? 0 : time - this.lastTime;
        if (deltaTime < 0) {
            console.warn("Warning: Specified time is in the past");
            deltaTime = 0;
        } else if (deltaTime > 100) {
            console.warn("Over 100s between two notes. Did you feed time in millisecond to the model?")
        }
        if (pitch < 21 || pitch >= 21 + PIANO_NUM_KEYS) {
            throw "Specified MIDI note is out of piano's range";
        }

        const log1pDeltaTime = Math.log1p(deltaTime);
        // Run model
        if (dbHint) {
            console.info("Online *** db hinted ***");
            this.lastBeatPred = 1;
            this.lastDownbeatPred = 1;
        }
        const [outputs, nextState] = await this.dec.forward(
            pitch - 21, // pitch
            log1pDeltaTime, // dt
            velocity, // velocity
            [this.lastBeatPred, this.lastDownbeatPred], // label
            this.lastHidden, // prev state
        );
        // Forward handles lastHidden dispose issue

        // Update state
        this.lastTime = time;
        this.lastHidden = nextState;

        const beatProb = sigmoid(outputs.beat)
        const downbeatProb = sigmoid(outputs.downbeat)
        this.lastBeatPred = Number(beatProb > BEAT_THRES);
        this.lastDownbeatPred = Number(downbeatProb > DOWNBEAT_THRES);
        return [beatProb, downbeatProb];
    }

    reset() {
        console.debug("Reset OnlineMBT")
        if (this.lastHidden !== null) {
            this.lastHidden.dispose();
        }
        this.lastTime = null;
        this.lastHidden = null;
        this.lastBeatPred = 0;
        this.lastDownbeatPred = 0;
    }

    async dispose() {
        if (this.lastHidden !== null) {
            this.lastHidden.dispose();
        }
        await this.dec?.dispose();
    }
}

export default OnlineMBT;