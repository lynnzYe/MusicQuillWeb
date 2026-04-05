import { expect, test } from 'vitest'
import { exampleMidiSeq } from './testTokenizer.test'
import { BeatPoint } from '../types/types'
import { computeOnlineMeasure, onlineBeatPointsToBPMeasures, updateBeatPointDownbeatTactus } from '../services/OnlineInterpolator'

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
    { timestamp: 3084.39254761, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[21] },  // Modified to 1 to check 
    { timestamp: 3091.87126160, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[22] },  // online downbeat update logic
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
    { timestamp: 4449.77331161, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[45] },
    { timestamp: 4462.59355545, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[46] },
    { timestamp: 4466.86697006, tactus: 0, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[47] },
    { timestamp: 4470.07226944, tactus: 1, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[48] },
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

test('check online beatpoints to score', () => {
    const newPoints = structuredClone(bpoints)
    updateBeatPointDownbeatTactus(newPoints, null)
    expect(newPoints.at(21)?.tactus).toEqual(0)
    expect(newPoints.at(22)?.tactus).toEqual(0)

    expect(newPoints.at(45)?.tactus).toEqual(0)
    expect(newPoints.at(46)?.tactus).toEqual(0)
    expect(newPoints.at(47)?.tactus).toEqual(0)
    expect(newPoints.at(48)?.tactus).toEqual(0)

    const measures = computeOnlineMeasure(newPoints)
    expect(measures.length).toEqual(3)
    measures.forEach((m) => {
        expect(m.meter).toEqual([4, 4])
        expect(m.nTactus).toEqual(4)
    })
    console.debug(measures)

})