export const PIANO_NUM_KEYS = 88


export const INTERPOLATE_LEN = 8;
export const CHORD_THRES = 110; // a bit higher than MIR convention to resolve frequent beat prediction
export const MAX_QUARTER_MEASURE = 4; // If no downbeat predicted, measure will increase forever. Not ideal.
export const QUANTIZE_LEVEL = 0.25;