import OnlineMBT from "../model/OnlineMBT";


export interface ModelStatus {
    name: string;
    passedTest: boolean;
}

export class ModelRegistry {
    beatTracker?: OnlineMBT;
    // measurePredictor: MeasureModel;
    private loaded: boolean = false

    async loadAll(): Promise<ModelStatus[]> {
        /**
         * Load all models in the registry
         * :return: Promise - model test status, error, etc.
         */
        if (this.loaded) return [];

        this.loaded = true
        let modelStats: ModelStatus[] = []
        this.beatTracker = new OnlineMBT();
        try {
            await this.beatTracker.init();
            modelStats.push({ name: 'onlineMBT', passedTest: true })
        } catch (err) {
            modelStats.push({ name: 'onlineMBT', passedTest: false })
            this.loaded = false
        }

        // this.measurePredictor = new MeasureModel();
        // await this.measurePredictor.loadModel();

        return modelStats
    }

    resetAll() {
        this.beatTracker?.reset()
        // Do this for all other models
    }

    disposeAll() {
        this.beatTracker?.dispose()
        // Do this for all other models
    }

    isAllLoaded() { return this.loaded }
}