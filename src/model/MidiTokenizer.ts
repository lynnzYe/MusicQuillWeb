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
}