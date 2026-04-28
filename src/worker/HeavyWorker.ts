import { RefineEngine } from '../services/TranscriptionEngines';

const engine = new RefineEngine();
let isBusy = false;

self.onmessage = async (e) => {
    switch (e.data.type) {
        case 'init':
            const status = await engine.init();
            console.debug("offline init done")
            postMessage({ type: 'initDone', status });
            break;

        case 'refine':
            if (isBusy) return; // Drop or queue depending on your preference
            isBusy = true;
            try {
                const refinedBeatPoints = await engine.processOffline(
                    e.data.midiSeq,
                    e.data.pastBeatPoints,
                    e.data.targetNoteCount
                );
                postMessage({
                    type: 'refineResult',
                    refinedBeatPoints,
                    startIdx: e.data.startIdx,
                    targetNoteCount: e.data.targetNoteCount
                });
            } catch (err) {
                console.error("HeavyWorker Error:", err);
            } finally {
                isBusy = false;
            }
            break;
        case 'dispose':
            await engine.dispose();
    }
};