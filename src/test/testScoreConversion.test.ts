import { expect, test } from 'vitest'
import { exampleMidiSeq } from './testTokenizer.test'
import { BeatPoint } from '../types/types'
// import { onlineBPoints } from './testOnlineInterpolator.test'
import { beatPointsToMeasure, bpMeasureToScoreMeasures, measureToNoteArr } from '../services/BeatPointToScore'
import { TranscriptionManager } from '../services/TranscriptionManager'

test("duration update", () => {
})

// test('check online only score conversion', () => {
//     const bpMeasures = beatPointsToMeasure(onlineBPoints)
//     // console.debug(bpMeasures)
//     const scoreMeasures = bpMeasureToScoreMeasures(bpMeasures)
//     // console.debug(scoreMeasures)
//     scoreMeasures.forEach((e) => {
//         // console.debug("=========")
//         // console.debug(e.notes)
//     })

//     // console.debug(measureToNoteArr(scoreMeasures)) // Print this in python to check score
// })