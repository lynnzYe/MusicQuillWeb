// import { TranscriptionEngine } from "./OldTranscriptionEngine";
// import { ModelRegistry } from "./ModelRegistry";

// const models = new ModelRegistry();
// const engine = new TranscriptionEngine(models); // Singleton TranscriptionEngine

// let highPriorityQueue = Promise.resolve();
// let backgroundQueue = Promise.resolve();

// let isOfflineBusy = false;

// /**************************
//  * List of External Message Types:
//  * @method initDone
//  * - return ModelStatus[]
//  * 
//  * @method scoreUpdate
//  * - returns updated StructuredNote[] 
//  * - each scoreUpdate call will trigger a throttled score global repaint in ScoreDisplay
//  *  - ret StructuredNotes -> generatedXml -> xml state update -> useEffect[xml] in ScoreDisplay
//  * 
//  * @method beatProbUpdate
//  * - returns predicted beat/downbeat probability for input MIDI event (stateful)
//  **************************/

// self.onmessage = (e) => {
//     // console.debug("woker received message:", e.data)
//     // --- HIGH PRIORITY LANE ---
//     // All real-time MIDI events and control messages (init, reset) go here.
//     // They must execute in strict chronological order.
//     highPriorityQueue = highPriorityQueue.then(async () => {
//         switch (e.data.type) {
//             case 'trackBeat':
//                 // Highest priority: UI needs beat probability ASAP
//                 if (e.data.event?.velocity !== undefined) {
//                     await engine.trackBeat(e.data.event, e.data.hint);
//                 }
//                 break;

//             case 'transcribeMidi':
//                 // Online Transcription: Fast state update and note appending
//                 if (e.data.event == null || e.data.event.velocity === undefined) {
//                     console.debug("Skipping null midi event:", e.data.event)
//                     break
//                 }
//                 engine.midiStateUpdate(e.data.event, e.data.downbeatProb);
//                 await engine.onlineTranscription(e.data.event, e.data.beatProb, e.data.downbeatProb);

//                 // Trigger Background Refinement if conditions are met
//                 if (engine.shouldOfflineRefine() && !isOfflineBusy) {
//                     triggerOfflineRefinement();
//                 }
//                 break;

//             case 'init':
//                 const status = await engine.init();
//                 postMessage({ type: "initDone", status });
//                 break;

//             case 'setOfflineStatus':
//                 engine.setOfflineStatus(e.data.status)
//                 break;


//             case 'reset':
//                 engine.reset();
//                 // When resetting, we should arguably clear the background queue too
//                 backgroundQueue = Promise.resolve();
//                 break;

//             case 'dispose':
//                 await engine.dispose();
//                 break;
//         }
//     }).catch(err => console.error("High Priority Queue Error:", err));
// };

// // Helper function for offline refinement
// function triggerOfflineRefinement() {
//     isOfflineBusy = true;
//     engine.resetPendingCounters(); // Reset counters in the high-priority thread immediately

//     backgroundQueue = backgroundQueue.then(async () => {
//         try {
//             // console.debug("--- Background Offline Refinement Starting ---");
//             await engine.offlineTranscription();
//         } catch (err) {
//             console.error("Offline Background Error:", err);
//         } finally {
//             isOfflineBusy = false;
//         }
//     });
// }


// /**
//  * Old worker processing logic, kept for legacy (past system worked.)
//  * @param e 
//  */
// async function handleMessageOld(e: any) {
//     // console.debug("received message:", e.data)
//     if (e.data.type === "init") {
//         // run model test
//         // returns: ModelStatus[]
//         const status = await engine.init();
//         // console.debug("Init model with status", status)
//         postMessage({ type: "initDone", status: status });
//     }

//     // [transcribeMidi refactored above]
//     else if (e.data.type === "transcribeMidi") {
//         // run TranscriptionEngine to process current event
//         // trigger `scoreUpdate` when applicable
//         await engine.transcribeMidiOld(e.data.event, e.data.beatProb, e.data.downbeatProb);
//     }

//     else if (e.data.type === "reset") {
//         // reset all model states
//         engine.reset();
//     }

//     else if (e.data.type === 'trackBeat') {
//         // obtain beat probabilities for current input MIDI event
//         // trigger `beatProbUpdate` post
//         await engine.trackBeat(e.data.event, e.data.hint)
//     }

//     else if (e.data.type === 'dispose') {
//         await engine.dispose()
//     }

//     // if (type === 'getScoreState') {
//     //     // obtain current score state from TranscriptionEngine
//     //     const scoreState = engine.getScoreState()
//     //     postMessage({ type: "scoreState", scoreState })
//     // }
// };