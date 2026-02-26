import { PIANO_NUM_KEYS } from "../types/music";
import { MidiBeatSS, testBeatSS } from "./lstm";

import * as tf from "@tensorflow/tfjs";

export const BEAT_THRES = 0.4;
export const DOWNBEAT_THRES = 0.5;

/**
 * Old OnlineMBT code using tensorflow.js for inference
 */


let mbtTestPromise: Promise<void> | null = null;

class OnlineMBT_tf {
    private dec: any

    private lastTime: number | null
    private lastBeatPred: number
    private lastDownbeatPred: number
    private lastHidden: any

    constructor() {
        // Performance state
        this.lastTime = null;
        this.lastBeatPred = 0;
        this.lastDownbeatPred = 0;
        this.lastHidden = null;
    }

    async init() {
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
        this.dec = new MidiBeatSS();
        await mbtTestPromise
        await this.dec.init();
        // Warm start
        this.track(0, 21, 0);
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
    track(time: number, pitch: number, velocity: number, dbHint: boolean = false) {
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
        const prevHidden = this.lastHidden;
        if (dbHint) {
            console.info("Online *** db hinted ***");
            this.lastBeatPred = 1;
            this.lastDownbeatPred = 1;
        }
        const [beatProb, downbeatProb, hidden] = tf.tidy(() => {
            // Pitch within 88 classes
            let feat = tf.tensor(
                [
                    [
                        pitch - 21,
                        log1pDeltaTime,
                        velocity,
                        this.lastBeatPred,
                        this.lastDownbeatPred,
                    ],
                ],
                [1, 5],
                "float32",
            );
            const [blgt, dblgt, hi] = this.dec.forward(feat, prevHidden);
            const beatProbTensor = tf.sigmoid(blgt);
            const downbeatProbTensor = tf.sigmoid(dblgt);
            const beatProb = beatProbTensor.dataSync()[0];
            const downbeatProb = downbeatProbTensor.dataSync()[0];
            return [beatProb, downbeatProb, hi];
        });

        // Update state
        if (prevHidden !== null) prevHidden.dispose();
        this.lastTime = time;
        this.lastHidden = hidden;
        this.lastBeatPred = Number(beatProb > BEAT_THRES);
        this.lastDownbeatPred = Number(downbeatProb > DOWNBEAT_THRES);
        return [beatProb, downbeatProb];
    }

    reset() {
        console.debug("Reset online beat tracker")
        if (this.lastHidden !== null) {
            this.lastHidden.dispose();
        }
        this.lastTime = null;
        this.lastHidden = null;
        this.lastBeatPred = 0;
        this.lastDownbeatPred = 0;
    }

    dispose() {
        if (this.lastHidden !== null) {
            this.lastHidden.dispose();
        }
        this.dec?.dispose();
    }
};