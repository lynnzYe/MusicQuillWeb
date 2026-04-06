import { HandSeparator } from "../model/HandSeparator";
import OnlineMBT from "../model/OnlineMBT";
import { ModelStatus } from "../types/types";
import OfflineMBT from '../model/OfflineMBT'


export class ModelRegistry {
    beatTracker?: OnlineMBT;
    bpTracker?: OfflineMBT
    handSeparator?: HandSeparator;

    // measurePredictor: MeasureModel;
    private loaded: boolean = false

    async loadAll(): Promise<ModelStatus[]> {
        /**
         * Load all models in the registry
         * :return: Promise - model test status, error, etc.
         */
        console.debug("Loading engines")
        if (this.loaded) return [];

        this.loaded = true
        let modelStats: ModelStatus[] = []
        /****************************
         * Init Online Beat Tracker
         ****************************/
        this.beatTracker = new OnlineMBT();
        try {
            await this.beatTracker.init();
            modelStats.push({ name: 'OnlineMBT', passedTest: true, enabled: true })
        } catch (err) {
            console.debug("online mbt err", err)
            modelStats.push({ name: 'OnlineMBT', passedTest: false, enabled: true })
            this.loaded = false
        }

        this.handSeparator = new HandSeparator();
        modelStats.push({ name: "OnlineHandSeparator", passedTest: true, enabled: true })
        // console.debug("Hand separator init:", this.handSeparator)

        /****************************
         * Init Offline Beat Tracker
         ****************************/
        this.bpTracker = new OfflineMBT();
        try {
            await this.bpTracker.init();
            modelStats.push({ name: 'OfflineMBT', passedTest: true, enabled: true })
        } catch (err) {
            console.debug("offline mbt err", err)
            modelStats.push({ name: 'OfflineMBT', passedTest: false, enabled: true })
            this.loaded = false
        }

        return modelStats
    }

    resetAll() {
        this.beatTracker?.reset()
        this.handSeparator?.reset()
        // Do this for all other models
    }

    async disposeAll() {
        await this.beatTracker?.dispose()
        // Do this for all other models
    }

    isAllLoaded() { return this.loaded }
}