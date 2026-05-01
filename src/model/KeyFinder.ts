import { RawMidiEvent } from "../types/types";

/**
 * Estimates the global key signature based on pitch duration.
 * @param noteMatrix Array of [pitch, velocity, duration]
 * @param contextLen How many notes to consider
 * @returns Number of fifths (MusicXML style)
 */
const majProfile = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, -1.29, 2.88];
const minProfile = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const fifthsMap: Record<number, number> = {
    0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6,
    5: -1, 10: -2, 3: -3, 8: -4, 1: -5
};

/**
 * Typescript impl. of Krumhansl-Schmuckler algorithm
 * @param noteMatrix 
 * @param contextLen 
 * @returns 
 */
export function estimateGlobalKeySignature(
    events: RawMidiEvent[],
    contextLen: number = 200
): number {
    // 1. Build duration-weighted pitch histogram
    const histogram = new Float64Array(12).fill(0);

    // Take the last N notes for a "rolling" context, or first N for global
    const startIdx = Math.max(0, events.length - contextLen);
    const context = events.slice(startIdx);

    for (const event of context) {
        const pitchClass = event.pitch % 12;
        // Use duration if available, otherwise default to 1.0 (approx 1 beat)
        const weight = event.offTimeStamp ? (event.offTimeStamp - event.timestamp) : 1000;
        // histogram[pitchClass] += weight;
        histogram[pitchClass] += Math.sqrt(weight); // Alternatively take log to reduce influence from e.g. repeated G in C alberti bass
    }

    let bestCorr = -Infinity;
    let bestKeyIdx = 0;
    let isMinor = false;

    // 2. K-K Correlation Loop
    for (let i = 0; i < 12; i++) {
        // Correct logic: Rotate the histogram so the 'i'-th pitch is at index 0
        const shiftedHist = new Float64Array(12);
        for (let j = 0; j < 12; j++) {
            // This 'un-rolls' the histogram so that index 0 becomes the tonic 'i'
            shiftedHist[j] = histogram[(j + i) % 12];
        }

        // Compare the major profile (tonic at 0) to our shifted data
        const majCorr = pearsonCorrelation(majProfile, Array.from(shiftedHist));
        if (majCorr > bestCorr) {
            bestCorr = majCorr;
            bestKeyIdx = i; // Tonic is 'i'
            isMinor = false;
        }

        const minCorr = pearsonCorrelation(minProfile, Array.from(shiftedHist));
        if (minCorr > bestCorr) {
            bestCorr = minCorr;
            bestKeyIdx = i;
            isMinor = true;
        }
    }

    // 3. Resolve Relative Major & Map to Fifths
    if (isMinor) bestKeyIdx = (bestKeyIdx + 3) % 12;

    return fifthsMap[bestKeyIdx] ?? 0;
}

/**
 * Calculates the Pearson Correlation Coefficient between two arrays
 */
function pearsonCorrelation(x: number[], y: number[]): number {
    const n = x.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;

    for (let i = 0; i < n; i++) {
        sumX += x[i];
        sumY += y[i];
        sumXY += x[i] * y[i];
        sumX2 += x[i] * x[i];
        sumY2 += y[i] * y[i];
    }

    const num = (n * sumXY) - (sumX * sumY);
    const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

    if (den === 0) return 0;
    return num / den;
}