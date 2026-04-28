import { expect, test } from 'vitest'
import { RawMidiEvent, BeatPoint, BpMeasure, BpPos } from '../types/types'

import { computeBpPos, refineMeter, precomputeBeatGrid, groupMeasures, offlineBeatPointsToBPMeasures, sliceOfflineMeasures } from '../services/OfflineInterpolator'
import { sampleBPoints } from './testutils';
import { beatPointsToMeasure, bpMeasureToScoreMeasures, measureToScoreState } from '../services/BeatPointToScore';
import { oooPoints } from './testOnlineInterpolator.test';


test('check offlineBeatPointsToBPMeasures', () => {
    const beatPosList = computeBpPos(sampleBPoints)
    // console.debug(beatPosList)
    let measures = sliceOfflineMeasures(beatPosList)
    measures = refineMeter(measures)
    measures.map((e, i) => {
        expect(e.meter).toEqual([4, 4])
    })

    const bpMeasures = offlineBeatPointsToBPMeasures(sampleBPoints)
    expect(bpMeasures.length).toBe(measures.length);

    bpMeasures.forEach((bpMeasure, i) => {
        expect(bpMeasure.meter).toEqual(measures[i].meter); // 1. Verify Meter consistency
        expect(bpMeasure.nTactus).toBe(bpMeasure.meter[0]);// 2. Verify Tactus count matches meter numerator
        for (let j = 1; j < bpMeasure.bpPositions.length; j++) {
            const t2 = bpMeasure.bpPositions[j].tactus
            const t1 = bpMeasure.bpPositions[j - 1].tactus
            if (((t2 - t1 + 4) % 4) > 1) {
                console.error("at i=", j, t2, t1)
            }
            expect((t2 - t1 + 4) % 4).toBeLessThanOrEqual(1) // 3. Tactus tatum consistency - periodic (saw-like), increasing 
        }
    });
})

// TODO @Bmois add 6/8 test case Chopin Ballade No.2