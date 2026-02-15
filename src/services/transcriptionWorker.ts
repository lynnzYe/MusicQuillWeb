
import { TranscriptionEngine } from "../services/TranscriptionEngine";
import { ScoreState, RawMidiEvent } from "../types/types";

let engine: TranscriptionEngine | null = null;

self.onmessage = (e: MessageEvent) => {
    const { type, payload } = e.data;

    switch (type) {
        case "INIT":
            // Initialize engine without models (it will rely on passed-in probabilities)
            // We pass an empty/mock registry to satisfy the constructor
            engine = new TranscriptionEngine({
                isAllLoaded: () => true,
                resetAll: () => { },
                disposeAll: () => { }
            } as any);
            self.postMessage({ type: "READY" });
            break;

        case "RESET":
            engine?.reset();
            self.postMessage({ type: "SCORE_UPDATE", state: engine?.getScoreState() });
            break;

        case "DRAW_EVENT":
            if (!engine) return;
            const { event, beatProb, downbeatProb } = payload;

            // Use the pre-calculated probabilities from the main thread
            engine.drawMidiEvent(event, (state: ScoreState) => {
                self.postMessage({ type: "SCORE_UPDATE", state });
            }, beatProb, downbeatProb);
            break;

        case "DISPOSE":
            engine?.dispose();
            engine = null;
            break;
    }
};
