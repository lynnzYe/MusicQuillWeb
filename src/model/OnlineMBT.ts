import { PIANO_NUM_KEYS } from "../types/music";
import { MidiBeatSS, testBeatSS } from "./lstm";

import * as tf from "@tensorflow/tfjs";

export const BEAT_THRES = 0.4;
export const DOWNBEAT_THRES = 0.5;



class OnlineMBT {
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
        if (!window._onlineMBTTestRan) {
            window._onlineMBTTestRan = true;
            await testBeatSS();
        }
        this.dec = new MidiBeatSS();
        await this.dec.init();
        // Warm start
        this.track(0, 21, 0);
        this.reset();
    }

    track(time: number, pitch: number, velocity: number, dbHint: boolean = false) {
        // Check inputs
        velocity = velocity === undefined ? 64 : velocity;
        let deltaTime = this.lastTime === null ? 0 : time - this.lastTime;
        if (deltaTime < 0) {
            console.log("Warning: Specified time is in the past");
            deltaTime = 0;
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
        const [beat_prob, downbeat_prob, hidden] = tf.tidy(() => {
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
            const beat_prob = tf.sigmoid(blgt);
            const downbeat_prob = tf.sigmoid(dblgt);
            return [beat_prob, downbeat_prob, hi];
        });

        // Update state
        if (prevHidden !== null) prevHidden.dispose();
        this.lastTime = time;
        this.lastHidden = hidden;
        this.lastBeatPred = Number(beat_prob > BEAT_THRES);
        this.lastDownbeatPred = Number(downbeat_prob > DOWNBEAT_THRES);
        return [beat_prob, downbeat_prob];
    }

    reset() {
        console.info("Reset online beat tracker")
        if (this.lastHidden !== null) {
            this.lastHidden.dispose();
        }
        this.lastTime = null;
        this.lastHidden = null;
    }

    dispose() {
        if (this.lastHidden !== null) {
            this.lastHidden.dispose();
        }
        this.dec.dispose();
    }
}

export default OnlineMBT;