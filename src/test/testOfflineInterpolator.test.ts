import { expect, test } from 'vitest'
import { RawMidiEvent } from '../types/types'
import { exampleMidiSeq } from './testTokenizer.test'

import { BeatPoint, computeBpPosFromBeatPoints, sliceIntoMeasures, refineMeter, precomputeBeatGrid, groupMeasures, accumulateSegmentPhase, globalTactusToRestructuredMeasure } from '../services/OfflineInterpolator'
import { Beaker } from 'lucide-react'
import { exp } from '@tensorflow/tfjs'

const bpoints: BeatPoint[] = [
    { timestamp: 2049.13926125, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[0] },
    { timestamp: 2053.41267586, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[1] },
    { timestamp: 2066.23315811, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[2] },
    { timestamp: 2075.84857941, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[3] },
    { timestamp: 2152.77147293, tactus: 1, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[4] },
    { timestamp: 2224.35235977, tactus: 1, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[5] },
    { timestamp: 2306.61702156, tactus: 1, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[6] },
    { timestamp: 2387.81356812, tactus: 2, tatum: 0, isAnchor: true, midiPtr: exampleMidiSeq[7] },
    { timestamp: 2396.36039734, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[8] },
    { timestamp: 2396.36039734, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[9] },
    { timestamp: 2397.42875099, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[10] },
    { timestamp: 2495.71919441, tactus: 2, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[11] },
    { timestamp: 2599.35140610, tactus: 2, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[12] },
    { timestamp: 2695.50490379, tactus: 2, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[13] },
    { timestamp: 2740.37647247, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[14] },
    { timestamp: 2749.99189377, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[15] },
    { timestamp: 2755.33366203, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[16] },
    { timestamp: 2849.35045242, tactus: 3, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[17] },
    { timestamp: 2943.36748123, tactus: 3, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[18] },
    { timestamp: 3012.81166077, tactus: 3, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[19] },
    { timestamp: 3080.11913300, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[20] },
    { timestamp: 3084.39254761, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[21] },
    { timestamp: 3091.87126160, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[22] },
    { timestamp: 3174.13592339, tactus: 0, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[23] },
    { timestamp: 3264.94765282, tactus: 0, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[24] },
    { timestamp: 3370.71657181, tactus: 0, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[25] },
    { timestamp: 3440.16075134, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[26] },
    { timestamp: 3443.36581230, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[27] },
    { timestamp: 3451.91287994, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[28] },
    { timestamp: 3537.38284111, tactus: 1, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[29] },
    { timestamp: 3619.64750290, tactus: 1, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[30] },
    { timestamp: 3691.22838974, tactus: 1, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[31] },
    { timestamp: 3766.01457596, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[32] },
    { timestamp: 3774.56140518, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[33] },
    { timestamp: 3775.62999725, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[34] },
    { timestamp: 3851.48429871, tactus: 2, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[35] },
    { timestamp: 3948.70638847, tactus: 2, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[36] },
    { timestamp: 4049.13330078, tactus: 2, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[37] },
    { timestamp: 4102.55193710, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[38] },
    { timestamp: 4110.03065109, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[39] },
    { timestamp: 4115.37265778, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[40] },
    { timestamp: 4121.78277969, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[41] },
    { timestamp: 4197.63708115, tactus: 3, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[42] },
    { timestamp: 4295.92752457, tactus: 3, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[43] },
    { timestamp: 4385.67066193, tactus: 3, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[44] },
    { timestamp: 4449.77331161, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[45] },
    { timestamp: 4462.59355545, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[46] },
    { timestamp: 4466.86697006, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[47] },
    { timestamp: 4470.07226944, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[48] },
    { timestamp: 4538.44833374, tactus: 0, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[49] },
    { timestamp: 4604.68721390, tactus: 0, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[50] },
    { timestamp: 4688.02022934, tactus: 0, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[51] },
    { timestamp: 4753.19099426, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[52] },
    { timestamp: 4773.49042892, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[53] },
    { timestamp: 4773.49042892, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[54] },
    { timestamp: 4776.69525146, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[55] },
    { timestamp: 4860.02826691, tactus: 1, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[56] },
    { timestamp: 4920.92561722, tactus: 1, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[57] },
    { timestamp: 4986.09638214, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[58] },
    { timestamp: 5009.60063934, tactus: 1, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[59] },
    { timestamp: 5038.44690323, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[60] },
    { timestamp: 5065.15598297, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[61] },
    { timestamp: 5088.66024017, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[62] },
    { timestamp: 5158.10441971, tactus: 2, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[63] }
]

const secBpoints: BeatPoint[] = [
    { timestamp: 3775.62999725, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[0] },
    { timestamp: 3851.48429871, tactus: 1, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[1] },
    { timestamp: 3948.70638847, tactus: 1, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[2] },
    { timestamp: 4049.13330078, tactus: 1, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[3] },
    { timestamp: 4102.55193710, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[4] },
    { timestamp: 4110.03065109, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[5] },
    { timestamp: 4115.37265778, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[6] },
    { timestamp: 4121.78277969, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[7] },
    { timestamp: 4197.63708115, tactus: 2, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[8] },
    { timestamp: 4295.92752457, tactus: 2, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[9] },
    { timestamp: 4385.67066193, tactus: 2, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[10] },
    { timestamp: 4449.77331161, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[11] },
    { timestamp: 4462.59355545, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[12] },
    { timestamp: 4466.86697006, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[13] },
    { timestamp: 4470.07226944, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[14] },
    { timestamp: 4538.44833374, tactus: 3, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[15] },
    { timestamp: 4604.68721390, tactus: 3, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[16] },
    { timestamp: 4688.02022934, tactus: 3, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[17] },
    { timestamp: 4753.19099426, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[18] },
    { timestamp: 4773.49042892, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[19] },
    { timestamp: 4773.49042892, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[20] },
    { timestamp: 4776.69525146, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[21] },
    { timestamp: 4860.02826691, tactus: 0, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[22] },
    { timestamp: 4920.92561722, tactus: 0, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[23] },
    { timestamp: 4986.09638214, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[24] },
    { timestamp: 5009.60063934, tactus: 0, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[25] },
    { timestamp: 5038.44690323, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[26] },
    { timestamp: 5065.15598297, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[27] },
    { timestamp: 5088.66024017, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[28] },
    { timestamp: 5158.10441971, tactus: 1, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[29] },
    { timestamp: 5255.32627106, tactus: 1, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[30] },
    { timestamp: 5362.16354370, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[31] },
    { timestamp: 5365.36884308, tactus: 1, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[32] },
    { timestamp: 5380.32579422, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[33] },
    { timestamp: 5444.42844391, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[34] },
    { timestamp: 5458.31727982, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[35] },
    { timestamp: 5544.85559464, tactus: 2, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[36] },
    { timestamp: 5621.77848816, tactus: 2, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[37] },
    { timestamp: 5693.35937500, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[38] },
    { timestamp: 5704.04291153, tactus: 2, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[39] },
    { timestamp: 5728.61576080, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[40] },
    { timestamp: 5761.73496246, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[41] },
    { timestamp: 5786.30781174, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[42] },
    { timestamp: 5848.27327728, tactus: 3, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[43] },
    { timestamp: 5869.64082718, tactus: 3, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[44] },
    { timestamp: 5948.70042801, tactus: 3, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[45] },
    { timestamp: 6020.28131485, tactus: 3, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[46] },
    { timestamp: 6087.58878708, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[47] },
    { timestamp: 6093.99890900, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[48] },
    { timestamp: 6100.40950775, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[49] },
    { timestamp: 6189.08452988, tactus: 0, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[50] },
    { timestamp: 6259.59682465, tactus: 0, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[51] },
    { timestamp: 6333.31441879, tactus: 0, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[52] },
    { timestamp: 6443.35699081, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[53] },
    { timestamp: 6446.56229019, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[54] },
    { timestamp: 6448.69899750, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[55] },
    { timestamp: 6451.90382004, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[56] },
    { timestamp: 6637.80069351, tactus: 1, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[57] },
    { timestamp: 6637.80069351, tactus: 1, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[58] },
    { timestamp: 6637.80069351, tactus: 1, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[59] },
    { timestamp: 6708.31346512, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[60] },
    { timestamp: 6725.40760040, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[61] },
    { timestamp: 6786.30495071, tactus: 2, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[62] },
    { timestamp: 6791.64648056, tactus: 2, tatum: 6, isAnchor: false, midiPtr: exampleMidiSeq[63] },
]

const targetBeatPosList = [
    { tactus: 1, tatum: 0, beatpoints: [[Object], [Object], [Object], [Object]], timestamp: 2059.822916985 },
    { tactus: 1, tatum: 6, beatpoints: [[Object]], timestamp: 2152.77147293 },
    { tactus: 1, tatum: 12, beatpoints: [[Object]], timestamp: 2224.35235977 },
    { tactus: 1, tatum: 18, beatpoints: [[Object]], timestamp: 2306.61702156 },
    { tactus: 2, tatum: 0, beatpoints: [[Object], [Object], [Object], [Object]], timestamp: 2396.36039734 },
    { tactus: 2, tatum: 6, beatpoints: [[Object]], timestamp: 2495.71919441 },
    { tactus: 2, tatum: 12, beatpoints: [[Object]], timestamp: 2599.3514061 },
    { tactus: 2, tatum: 18, beatpoints: [[Object]], timestamp: 2695.50490379 },
    { tactus: 3, tatum: 0, beatpoints: [[Object], [Object], [Object]], timestamp: 2749.99189377 },
    { tactus: 3, tatum: 6, beatpoints: [[Object]], timestamp: 2849.35045242 },
    { tactus: 3, tatum: 12, beatpoints: [[Object]], timestamp: 2943.36748123 },
    { tactus: 3, tatum: 18, beatpoints: [[Object]], timestamp: 3012.81166077 },
    { tactus: 0, tatum: 0, beatpoints: [[Object], [Object], [Object]], timestamp: 3084.39254761 },
    { tactus: 0, tatum: 6, beatpoints: [[Object]], timestamp: 3174.13592339 },
    { tactus: 0, tatum: 12, beatpoints: [[Object]], timestamp: 3264.94765282 },
    { tactus: 0, tatum: 18, beatpoints: [[Object]], timestamp: 3370.71657181 },
    { tactus: 1, tatum: 0, beatpoints: [[Object], [Object], [Object]], timestamp: 3443.3658123 },
    { tactus: 1, tatum: 6, beatpoints: [[Object]], timestamp: 3537.38284111 },
    { tactus: 1, tatum: 12, beatpoints: [[Object]], timestamp: 3619.6475029 },
    { tactus: 1, tatum: 18, beatpoints: [[Object]], timestamp: 3691.22838974 },
    { tactus: 2, tatum: 0, beatpoints: [[Object], [Object], [Object]], timestamp: 3774.56140518 },
    { tactus: 2, tatum: 6, beatpoints: [[Object]], timestamp: 3851.48429871 },
    { tactus: 2, tatum: 12, beatpoints: [[Object]], timestamp: 3948.70638847 },
    { tactus: 2, tatum: 18, beatpoints: [[Object]], timestamp: 4049.13330078 },
    { tactus: 3, tatum: 0, beatpoints: [[Object], [Object], [Object], [Object]], timestamp: 4112.701654435 },
    { tactus: 3, tatum: 6, beatpoints: [[Object]], timestamp: 4197.63708115 },
    { tactus: 3, tatum: 12, beatpoints: [[Object]], timestamp: 4295.92752457 },
    { tactus: 3, tatum: 18, beatpoints: [[Object]], timestamp: 4385.67066193 },
    { tactus: 0, tatum: 0, beatpoints: [[Object], [Object], [Object], [Object]], timestamp: 4464.730262755 },
    { tactus: 0, tatum: 6, beatpoints: [[Object]], timestamp: 4538.44833374 },
    { tactus: 0, tatum: 12, beatpoints: [[Object]], timestamp: 4604.6872139 },
    { tactus: 0, tatum: 18, beatpoints: [[Object]], timestamp: 4688.02022934 },
    { tactus: 1, tatum: 0, beatpoints: [[Object], [Object], [Object], [Object]], timestamp: 4773.49042892 },
    { tactus: 1, tatum: 6, beatpoints: [[Object]], timestamp: 4860.02826691 },
    { tactus: 1, tatum: 12, beatpoints: [[Object]], timestamp: 4920.92561722 },
    { tactus: 1, tatum: 18, beatpoints: [[Object]], timestamp: 5009.60063934 },
    { tactus: 2, tatum: 0, beatpoints: [[Object], [Object], [Object], [Object]], timestamp: 5051.8014431 },
    { tactus: 2, tatum: 6, beatpoints: [[Object]], timestamp: 5158.10441971 }
]

test(
    'check offline meter interpolation for Chopin Op.10-4', () => {
        // 1. Compute BpPos from raw BeatPoints
        const beatPosList = computeBpPosFromBeatPoints(bpoints)

        // 2. Validate BeatPos consistency
        expect(beatPosList.length).toEqual(38) // This is a good test case for rolled chords & fast tempo handling
        // console.debug("BeatPos: ", beatPosList)
        beatPosList.forEach((pos, i) => {
            const target = targetBeatPosList[i];

            // Exact match for logical grid position
            expect(pos.tactus).toBe(target.tactus);
            expect(pos.tatum).toBe(target.tatum);

            // Exact match for number of MIDI events grouped into this position
            // (Crucial for rolled chords/arpeggios)
            expect(pos.beatpoints.length).toBe(target.beatpoints.length);

            // Fuzzy match for timestamp (within 20ms)
            const timeDiff = Math.abs(pos.timestamp - target.timestamp);
            expect(timeDiff).toBeLessThan(20);
        });

        // 3. Slice into Measures
        const measures = sliceIntoMeasures(beatPosList)
        expect(measures.length).toEqual(3)
        measures.forEach(m => {
            // Initial slice should default to [4, 4] based on tactus 0-3
            expect(m.meter).toEqual([4, 4]);
        });
        // console.debug("Measures: ", measures)

        // 4. Refine Meter (Differentiate Simple vs Compound)
        const refinedMeasures = refineMeter(measures)
        // Since Chopin 10-4 is straight 16th notes (tatums 0, 6, 12, 18), 
        // refineMeter should NOT detect compound meter (it stays 4/4).
        expect(refinedMeasures).toEqual(measures)
        // console.debug("Refined measures: ", refinedMeasures)

        const preMeasures = precomputeBeatGrid(bpoints) // This func should do the exact same thing as above
        expect(preMeasures).toEqual(refinedMeasures)
    }
)

test('check offline phase correction for Chopin Op.10-4', () => {
    const measures = precomputeBeatGrid(bpoints)
    // Phase correction:
    // 1. group measures by meter
    const segments = groupMeasures(measures)
    expect(segments.length).toEqual(1)
    expect(segments[0].length).toEqual(3) // Three measures (should not change)
    // segments.forEach(e => {
    //     console.debug('Segments:', e)
    // })
    // console.debug('Segments:', segments)

    // 2. calibrate phase for each group
    const processedSegments = segments.map(segment => accumulateSegmentPhase(segment));
    expect(processedSegments.length).toEqual(1)
    // console.debug('processed:', processedSegments)

    const phaseCorrectedMeasures = globalTactusToRestructuredMeasure(processedSegments)
    // console.debug("phase corrected measqgures", phaseCorrectedMeasures)
    expect(phaseCorrectedMeasures.length).toEqual(4)
    expect(phaseCorrectedMeasures.at(0)?.bpPositions.length == 4)
    expect(phaseCorrectedMeasures.at(1)?.bpPositions.length == 16)
    expect(phaseCorrectedMeasures.at(2)?.bpPositions.length == 16)
    expect(phaseCorrectedMeasures.at(3)?.bpPositions.length == 2) // Last measure two beat positions
    console.debug("Measure", 0, phaseCorrectedMeasures[0])
    // phaseCorrectedMeasures.forEach((e, idx) => {
    //     console.debug("Measure", idx, e)
    // })

})

test('check offline reconciliation!!! Big test', () => {


})


// TODO @Bmois add 6/8 test case Chopin Ballade No.2