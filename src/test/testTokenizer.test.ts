import { expect, test } from 'vitest'
import { RawMidiEvent } from '../types/types'
import MultBPTokenizer, { DT_TOKEN_CONFIG } from '../model/MidiTokenizer'

export const exampleMidiSeq: RawMidiEvent[] = [
    { pitch: 80.0, velocity: 91.0, timestamp: 2049.13926125, type: "on" },
    { pitch: 68.0, velocity: 87.0, timestamp: 2053.41267586, type: "on" },
    { pitch: 56.0, velocity: 80.0, timestamp: 2066.23315811, type: "on" },
    { pitch: 44.0, velocity: 78.0, timestamp: 2075.84857941, type: "on" },
    { pitch: 78.0, velocity: 73.0, timestamp: 2152.77147293, type: "on" },
    { pitch: 76.0, velocity: 69.0, timestamp: 2224.35235977, type: "on" },
    { pitch: 75.0, velocity: 59.0, timestamp: 2306.61702156, type: "on" },
    { pitch: 73.0, velocity: 89.0, timestamp: 2387.81356812, type: "on" },
    { pitch: 37.0, velocity: 82.0, timestamp: 2396.36039734, type: "on" },
    { pitch: 85.0, velocity: 85.0, timestamp: 2396.36039734, type: "on" },
    { pitch: 49.0, velocity: 87.0, timestamp: 2397.42875099, type: "on" },
    { pitch: 75.0, velocity: 65.0, timestamp: 2495.71919441, type: "on" },
    { pitch: 72.0, velocity: 75.0, timestamp: 2599.35140610, type: "on" },
    { pitch: 73.0, velocity: 66.0, timestamp: 2695.50490379, type: "on" },
    { pitch: 69.0, velocity: 71.0, timestamp: 2740.37647247, type: "on" },
    { pitch: 66.0, velocity: 69.0, timestamp: 2749.99189377, type: "on" },
    { pitch: 75.0, velocity: 70.0, timestamp: 2755.33366203, type: "on" },
    { pitch: 76.0, velocity: 70.0, timestamp: 2849.35045242, type: "on" },
    { pitch: 73.0, velocity: 69.0, timestamp: 2943.36748123, type: "on" },
    { pitch: 75.0, velocity: 66.0, timestamp: 3012.81166077, type: "on" },
    { pitch: 68.0, velocity: 69.0, timestamp: 3080.11913300, type: "on" },
    { pitch: 64.0, velocity: 65.0, timestamp: 3084.39254761, type: "on" },
    { pitch: 76.0, velocity: 72.0, timestamp: 3091.87126160, type: "on" },
    { pitch: 78.0, velocity: 72.0, timestamp: 3174.13592339, type: "on" },
    { pitch: 75.0, velocity: 78.0, timestamp: 3264.94765282, type: "on" },
    { pitch: 76.0, velocity: 69.0, timestamp: 3370.71657181, type: "on" },
    { pitch: 63.0, velocity: 69.0, timestamp: 3440.16075134, type: "on" },
    { pitch: 66.0, velocity: 63.0, timestamp: 3443.36581230, type: "on" },
    { pitch: 78.0, velocity: 78.0, timestamp: 3451.91287994, type: "on" },
    { pitch: 80.0, velocity: 71.0, timestamp: 3537.38284111, type: "on" },
    { pitch: 76.0, velocity: 61.0, timestamp: 3619.64750290, type: "on" },
    { pitch: 78.0, velocity: 68.0, timestamp: 3691.22838974, type: "on" },
    { pitch: 64.0, velocity: 61.0, timestamp: 3766.01457596, type: "on" },
    { pitch: 80.0, velocity: 70.0, timestamp: 3774.56140518, type: "on" },
    { pitch: 61.0, velocity: 64.0, timestamp: 3775.62999725, type: "on" },
    { pitch: 81.0, velocity: 70.0, timestamp: 3851.48429871, type: "on" },
    { pitch: 80.0, velocity: 72.0, timestamp: 3948.70638847, type: "on" },
    { pitch: 85.0, velocity: 69.0, timestamp: 4049.13330078, type: "on" },
    { pitch: 66.0, velocity: 73.0, timestamp: 4102.55193710, type: "on" },
    { pitch: 61.0, velocity: 67.0, timestamp: 4110.03065109, type: "on" },
    { pitch: 57.0, velocity: 58.0, timestamp: 4115.37265778, type: "on" },
    { pitch: 78.0, velocity: 68.0, timestamp: 4121.78277969, type: "on" },
    { pitch: 80.0, velocity: 69.0, timestamp: 4197.63708115, type: "on" },
    { pitch: 78.0, velocity: 77.0, timestamp: 4295.92752457, type: "on" },
    { pitch: 85.0, velocity: 71.0, timestamp: 4385.67066193, type: "on" },
    { pitch: 76.0, velocity: 74.0, timestamp: 4449.77331161, type: "on" },
    { pitch: 64.0, velocity: 70.0, timestamp: 4462.59355545, type: "on" },
    { pitch: 56.0, velocity: 69.0, timestamp: 4466.86697006, type: "on" },
    { pitch: 61.0, velocity: 64.0, timestamp: 4470.07226944, type: "on" },
    { pitch: 78.0, velocity: 68.0, timestamp: 4538.44833374, type: "on" },
    { pitch: 76.0, velocity: 69.0, timestamp: 4604.68721390, type: "on" },
    { pitch: 85.0, velocity: 64.0, timestamp: 4688.02022934, type: "on" },
    { pitch: 75.0, velocity: 80.0, timestamp: 4753.19099426, type: "on" },
    { pitch: 61.0, velocity: 61.0, timestamp: 4773.49042892, type: "on" },
    { pitch: 63.0, velocity: 63.0, timestamp: 4773.49042892, type: "on" },
    { pitch: 54.0, velocity: 65.0, timestamp: 4776.69525146, type: "on" },
    { pitch: 76.0, velocity: 63.0, timestamp: 4860.02826691, type: "on" },
    { pitch: 75.0, velocity: 68.0, timestamp: 4920.92561722, type: "on" },
    { pitch: 49.0, velocity: 59.0, timestamp: 4986.09638214, type: "on" },
    { pitch: 85.0, velocity: 63.0, timestamp: 5009.60063934, type: "on" },
    { pitch: 56.0, velocity: 70.0, timestamp: 5038.44690323, type: "on" },
    { pitch: 73.0, velocity: 75.0, timestamp: 5065.15598297, type: "on" },
    { pitch: 64.0, velocity: 67.0, timestamp: 5088.66024017, type: "on" },
    { pitch: 80.0, velocity: 71.0, timestamp: 5158.10441971, type: "on" }
]

const targetTokens = [80, 88, 68, 88, 56, 90, 44, 89, 78, 99, 76, 99, 75, 100, 73, 100, 37, 89, 85, 88, 49, 88, 75, 103, 72, 103, 73, 102, 69, 95, 66, 89, 75, 88, 76, 102, 73, 102, 75, 98, 68, 98, 64, 88, 76, 89, 78, 100, 75, 101, 76, 104, 63, 98, 66, 88, 78, 89, 80, 101, 76, 100, 78, 99, 64, 99, 80, 89, 61, 88, 81, 99, 80, 102, 85, 103, 66, 96, 61, 89, 57, 88, 78, 89, 80, 99, 78, 103, 85, 101, 76, 98, 64, 90, 56, 88, 61, 88, 78, 98, 76, 98, 85, 100, 75, 98, 61, 91, 63, 88, 54, 88, 76, 100, 75, 97, 49, 98, 85, 91, 56, 92, 73, 92, 64, 91, 80, 98]

test(
    'check dt tokenizer for Chopin Op.10-4', () => {
        const tokenizer = new MultBPTokenizer(DT_TOKEN_CONFIG)
        const tokens = tokenizer.tokenizeDt(exampleMidiSeq)
        expect(tokens.length).toBe(targetTokens.length);
        try {
            expect(tokens).toEqual(targetTokens);
        } catch (error) {
            // Debugging tip: log the first mismatching index if it fails
            const firstMismatch = tokens.findIndex((t, i) => t !== targetTokens[i]);
            if (firstMismatch !== -1) {
                console.error(`Mismatch at index ${firstMismatch}. Expected ${targetTokens[firstMismatch]}, got ${tokens[firstMismatch]}`);
            }
            throw error;
        }
    }
)
