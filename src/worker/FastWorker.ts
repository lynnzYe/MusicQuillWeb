import { RealtimeEngine } from '../services/TranscriptionEngines';

const engine = new RealtimeEngine();
let queue = Promise.resolve();

self.onmessage = (e) => {
    queue = queue.then(async () => {
        switch (e.data.type) {
            case 'init':
                const status = await engine.init();
                postMessage({ type: 'initDone', status });
                break;

            case 'transcribeMidi':
                if (!e.data.event || e.data.event.velocity === undefined) break;
                // TODO @Bmois incorporate hint logic
                const resultWithSync = await engine.processOnlineWithSync(e.data.event);
                if (resultWithSync) {
                    postMessage({
                        type: 'realtimeResult',
                        newBeatPoints: resultWithSync.newBeatPoints,
                        durUpdateDict: resultWithSync.durUpdateDict,
                        beatProb: resultWithSync.beatProb,
                        downbeatProb: resultWithSync.downbeatProb,
                        event: e.data.event
                    });
                }
                break;

            case 'transcribeMidiNoDurUpdate':
                if (!e.data.event || e.data.event.velocity === undefined) break;
                // TODO @Bmois incorporate hint logic
                const result = await engine.processOnline(e.data.event);
                if (result) {
                    postMessage({
                        type: 'realtimeResult',
                        newBeatPoints: result.newBeatPoints,
                        beatProb: result.beatProb,
                        downbeatProb: result.downbeatProb,
                        event: e.data.event
                    });
                }
                break;

            case 'reset':
                engine.reset();
                break;

            case 'dispose':
                await engine.dispose();
        }
    }).catch(err => console.error("FastWorker Error:", err));
};