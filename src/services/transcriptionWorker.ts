
import { TranscriptionEngine } from "../services/TranscriptionEngine";
import { ModelRegistry } from "../services/ModelRegistry";
import { RawMidiEvent } from "../types/types";

let engine: TranscriptionEngine | null = null;
const registry = new ModelRegistry();

async function init() {
    engine = new TranscriptionEngine(registry);
    const status = await engine.init();
    self.postMessage({ type: 'STATUS', status });
}

self.onmessage = async (e: MessageEvent) => {
    const { type, payload } = e.data;

    if (type === 'INIT') {
        await init();
    } else if (type === 'RESET') {
        engine?.reset();
        self.postMessage({ type: 'SCORE_UPDATE', state: engine?.getScoreState() });
    } else if (type === 'MIDI_BATCH') {
        const events = payload as RawMidiEvent[];
        if (!engine) return;

        for (const event of events) {
            // Process each event in the batch
            engine.drawMidiEvent(event, (state) => {
                // Send state update back to main thread
                self.postMessage({ type: 'SCORE_UPDATE', state });
            });

            // Update probabilities for the UI (typically from the last event in batch)
            const probabilities = engine.trackBeatProb(event);
            if (probabilities) {
                self.postMessage({
                    type: 'PROB_UPDATE',
                    beatProb: probabilities[0],
                    downbeatProb: probabilities[1]
                });
            }
        }
    }
};

init();
