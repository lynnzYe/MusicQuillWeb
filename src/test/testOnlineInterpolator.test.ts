import { expect, test } from 'vitest'
import { BeatPoint } from '../types/types'
import { computeOnlineMeasure, onlineBeatPointsToBPMeasures, sliceMeasureOnline, updateBeatPointDownbeatTactus } from '../services/OnlineInterpolator'
import { computeBpPos, sortBeatPointsByMetricalDistance, sortBeatPointsByRotation } from '../services/OfflineInterpolator'
import { exampleMidiSeq, sampleBPoints } from './testutils'


export const oooPoints: BeatPoint[] = [
    { id: 'tmp', timestamp: 4920.92561722, tactus: 2, tatum: 12, isAnchor: false, midiPtr: exampleMidiSeq[57] },
    { id: 'tmp', timestamp: 4986.09638214, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[58] },
    { id: 'tmp', timestamp: 5009.60063934, tactus: 2, tatum: 18, isAnchor: false, midiPtr: exampleMidiSeq[59] },
    { id: 'tmp', timestamp: 5038.44690323, tactus: 3, tatum: 0, isAnchor: false, midiPtr: exampleMidiSeq[60] },
]

test('check sort beatpoints', () => {
    let newPoints = structuredClone(oooPoints)
    const sorted = sortBeatPointsByRotation(newPoints)
    // console.debug(sorted.map(e => [e.tactus, e.tatum]))
    for (var i = 1; i < sorted.length; i++) {
        const t2 = newPoints[i].tactus
        const t1 = newPoints[i - 1].tactus
        if (((t2 - t1 + 4) % 4) > 1) {
            console.error("at i=", i, t2, t1)
        }
        expect((t2 - t1 + 4) % 4).toBeLessThanOrEqual(1)
    }
    // console.debug('Sorted points', sorted)
})


test('check online beatpoints to score', () => {
    const newPoints = structuredClone(sampleBPoints)

    updateBeatPointDownbeatTactus(newPoints, [2387.81356812])
    // console.debug(newPoints.map((e, idx) => [idx, '', e.tactus, e.tatum]))

    const beatPosList = computeBpPos(newPoints)
    // console.debug(beatPosList.map((e, idx) => [idx, '', e.tactus, e.tatum]))

    const measures = sliceMeasureOnline(beatPosList)
    // console.debug(measures.map((e, idx) => [idx, '', e.meter, e.nTactus]))

    const targetMeasures = onlineBeatPointsToBPMeasures(structuredClone(sampleBPoints), [2387.81356812])

    for (var i = 0; i < measures.length; i++) {
        expect(measures[i].nTactus).toEqual(targetMeasures[i].nTactus)
        expect(measures[i].meter).toEqual(targetMeasures[i].meter)
        expect(measures[i].bpPositions[0]).toEqual(targetMeasures[i].bpPositions[0])
    }

    // Below tests downbeat anchor effect. Not implemented yet.
    // expect(measures.length).toEqual(4)
    // measures.forEach((m) => {
    //     expect(m.meter).toEqual([4, 4])
    //     expect(m.nTactus).toEqual(4)
    // })
    // console.debug(measures)

})