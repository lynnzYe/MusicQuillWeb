import { expect, test } from 'vitest'
import { RawMidiEvent } from '../types/types'
import MultBPTokenizer, { DT_TOKEN_CONFIG } from '../model/MidiTokenizer'
import { exampleMidiSeq } from './testutils'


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
