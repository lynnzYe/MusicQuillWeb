import { RawMidiEvent } from '../types/types'


type TokenConfig = {
    token_type_list: string[];
    max_time: number;
    time_res?: number;
    dt_n_bins?: number;
    multiplier: number;
    max_enc_length: number;
};


export const DT_TOKEN_CONFIG: TokenConfig = {
    token_type_list: ['pitch', 'dt_time', 'tactus', 'tatum', 'pad', 'bos', 'eos'],
    dt_n_bins: 255,
    max_time: 10,
    multiplier: 0.5,

    max_enc_length: 512
}

const VOCAB_SIZE_MAP: Record<string, number> = {
    'pitch': 88, // MAX_PIANO_PITCH - MIN_PIANO_PITCH + 1
    'abs_time': 0, // Calculated dynamically
    'dt_time': 0,  // Calculated dynamically
    'velocity': 32,
    'tactus': 5,
    'tatum': 24,
    'pad': 1,
    'bos': 1,
    'eos': 1,
    'mask': 1
};

export default class MultBPTokenizer {
    private config: TokenConfig;
    private vocab_size_map: Record<string, number> = {};
    private token_offset_map: Record<string, number> = {};
    private vocab_size: number = 0;
    private max_enc_length: number;
    private max_dec_length: number;

    constructor(config: TokenConfig) {
        this.config = config;
        this.max_enc_length = config.max_enc_length;
        this.max_dec_length = config.max_enc_length + 2;
        this._loadConfig();
    }

    public maxNoteCount() {
        return Math.floor(this.max_enc_length / 2)
    }

    public bosToken() {
        return this.token_offset_map['bos']
    }
    public eosToken() {
        return this.token_offset_map['eos']
    }

    private _loadConfig() {
        let currentOffset = 0;
        const types = this.config.token_type_list;

        types.forEach(type => {
            let size = VOCAB_SIZE_MAP[type];

            // Dynamic size calculations
            if (type === 'abs_time') {
                size = Math.round(this.config.max_time / this.config.time_res!);
            } else if (type === 'dt_time') {
                size = this.config.dt_n_bins! + 1;
            }

            this.vocab_size_map[type] = size;
            this.token_offset_map[type] = currentOffset;
            currentOffset += size;
        });

        this.vocab_size = currentOffset;
    }

    /**
     * Tokenize using Absolute Time (Interleaved: Pitch, Time, Pitch, Time...)
     * @param noteseq Array of [pitch, onset, duration, velocity]
     */
    tokenizeAbs(noteseq: RawMidiEvent[]): number[] {
        const onEvents = noteseq.filter(e => e.type === 'on');
        if (onEvents.length === 0) return [];
        const tokens = new Array(onEvents.length * 2).fill(this.token_offset_map['pad']);

        const firstOnset = onEvents[0].timestamp;
        const res = this.config.time_res!;
        const nbin = this.vocab_size_map['abs_time'];

        for (let i = 0; i < onEvents.length && (i * 2 + 1) < this.max_enc_length; i++) {
            const event = onEvents[i];
            const relativeOnset = event.timestamp - firstOnset;

            const timeIdx = Math.min(Math.max(Math.round(relativeOnset / res), 0), nbin - 1);

            tokens[i * 2] = event.pitch + this.token_offset_map['pitch'];
            tokens[i * 2 + 1] = timeIdx + this.token_offset_map['abs_time'];
        }

        return tokens;
    }

    /**
     * Tokenize using Log-scaled Delta Time
     */
    tokenizeDt(noteseq: RawMidiEvent[]): number[] {

        // Filter for only 'on' events
        const onEvents = noteseq.filter(e => e.type === 'on');
        if (onEvents.length === 0) return [];
        const tokens = new Array(onEvents.length * 2).fill(this.token_offset_map['pad']);

        const nLogBins = this.config.dt_n_bins!;
        const maxT = this.config.max_time;
        const mult = this.config.multiplier;
        const invDeltaLog = nLogBins / Math.log1p(maxT / mult);

        for (let i = 0; i < onEvents.length && (i * 2 + 1) < this.max_enc_length; i++) {
            const event = onEvents[i];
            const onset = event.timestamp / 1000;

            // Delta is relative to the previous 'on' event
            const prevOnset = i === 0 ? onEvents[0].timestamp / 1000 : onEvents[i - 1].timestamp / 1000;
            const delta = onset - prevOnset;

            let dtIdx: number;
            if (delta >= maxT) {
                dtIdx = nLogBins;
            } else {
                const scaledDelta = Math.max(0, delta) / mult;
                dtIdx = Math.floor(Math.log1p(scaledDelta) * invDeltaLog);
            }
            dtIdx = Math.min(Math.max(dtIdx, 0), nLogBins);

            tokens[i * 2] = event.pitch + this.token_offset_map['pitch'];
            tokens[i * 2 + 1] = dtIdx + this.token_offset_map['dt_time'];
        }

        return tokens;
    }

    /**
     * Convert beat phase 2D array to list of 1D beat tokens
     * @param beatPhase 
     * @returns 
     */
    tokenizeBeat(beatPhase: number[][]) {
        const tactusOffset = this.token_offset_map['tactus'];
        const tatumOffset = this.token_offset_map['tatum'];

        // We multiply by 2 because each beatPhase entry is a pair
        const tokens: number[] = [];

        for (let i = 0; i < beatPhase.length; i++) {
            // Safety: Ensure we don't exceed the maximum allowed decoder sequence length
            // (Leaving room for BOS/EOS which are added in the inference loop)
            if (tokens.length + 2 > this.max_dec_length) {
                console.warn("tokenizeBeat reached max dec length!", tokens.length + 2)
                break
            };

            const [tactus, tatum] = beatPhase[i];

            // 1. Map Tactus to global ID
            const tactusToken = tactus + tactusOffset;

            // 2. Map Tatum to global ID
            const tatumToken = tatum + tatumOffset;

            tokens.push(tactusToken, tatumToken);
        }
        return tokens;
    }

    /**
     * Decodes interleaved beat tokens into [Tactus, Tatum] pairs.
     * If invalid token predicted, set to -1. -> [-1, 12] for invalid tactus valid tatum
     * @param beatTokens 1D array of tokens (may includes BOS/EOS/PAD, though PAD should not appear)
     * @returns Array of [tactusIndex, tatumIndex]
     */
    decodeBeat(beatTokens: number[]): number[][] {
        const tactusOffset = this.token_offset_map['tactus'];
        const tatumOffset = this.token_offset_map['tatum'];

        // Limits based on vocab size to ensure tokens are in the correct "bucket"
        const tactusMax = tactusOffset + this.vocab_size_map['tactus'];
        const tatumMax = tatumOffset + this.vocab_size_map['tatum'];

        const bosId = this.token_offset_map['bos'];
        const eosId = this.token_offset_map['eos'];
        const padId = this.token_offset_map['pad'];

        // 1. Filter out structural tokens
        const dataTokens = beatTokens.filter(t => t !== bosId && t !== eosId && t !== padId);

        if (dataTokens.length === 0) return [];

        const result: number[][] = [];
        // 2. Process pairs
        for (let i = 0; i < dataTokens.length; i += 2) {
            const t1 = dataTokens[i];
            const t2 = dataTokens[i + 1]; // Might be undefined if odd length

            // Decode Tactus (Expected at even indices: 0, 2, 4...)
            const tactusIdx = (t1 >= tactusOffset && t1 < tactusMax)
                ? t1 - tactusOffset
                : -1;

            // Decode Tatum (Expected at odd indices: 1, 3, 5...)
            let tatumIdx = -1;
            if (t2 !== undefined) {
                tatumIdx = (t2 >= tatumOffset && t2 < tatumMax)
                    ? t2 - tatumOffset
                    : -1;
            }

            result.push([tactusIdx, tatumIdx]);
        }

        return result;
    }
}