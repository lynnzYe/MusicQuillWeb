import { TranscriptionEngine } from "./TranscriptionEngine";
import { ModelRegistry } from "./ModelRegistry";

const models = new ModelRegistry();
const engine = new TranscriptionEngine(models); // Singleton TranscriptionEngine

/**************************
 * List of External Message Types:
 * @method initDone
 * - return ModelStatus[]
 * 
 * @method scoreUpdate
 * - returns updated StructuredNote[] 
 * - each scoreUpdate call will trigger a throttled score global repaint in ScoreDisplay
 *  - ret StructuredNotes -> generatedXml -> xml state update -> useEffect[xml] in ScoreDisplay
 * 
 * @method beatProbUpdate
 * - returns predicted beat/downbeat probability for input MIDI event (stateful)
 **************************/

let processingQueue = Promise.resolve();

self.onmessage = (e) => {
    // Sequential 
    processingQueue = processingQueue.then(async () => {
        await handleMessage(e);
    }).catch(err => {
        console.error("Worker Error:", err);
    });
};

async function handleMessage(e) {
    // console.debug("received message:", e.data)
    if (e.data.type === "init") {
        // run model test
        // returns: ModelStatus[]
        const status = await engine.init();
        // console.debug("Init model with status", status)
        postMessage({ type: "initDone", status: status });
    }

    else if (e.data.type === "transcribeMidi") {
        // run TranscriptionEngine to process current event
        // trigger `scoreUpdate` when applicable
        await engine.transcribeMidi(e.data.event, e.data.beatProb, e.data.downbeatProb);
    }

    else if (e.data.type === "reset") {
        // reset all model states
        engine.reset();
    }

    else if (e.data.type === 'trackBeat') {
        // obtain beat probabilities for current input MIDI event
        // trigger `beatProbUpdate` post
        await engine.trackBeat(e.data.event, e.data.hint)
    }

    else if (e.data.type === 'dispose') {
        await engine.dispose()
    }

    // if (type === 'getScoreState') {
    //     // obtain current score state from TranscriptionEngine
    //     const scoreState = engine.getScoreState()
    //     postMessage({ type: "scoreState", scoreState })
    // }
};