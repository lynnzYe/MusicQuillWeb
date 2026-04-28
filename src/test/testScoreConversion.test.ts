import { expect, test } from 'vitest'
import { BeatPoint } from '../types/types'
import { beatPointsToMeasure, bpMeasureToScoreMeasures, measureToNoteArr } from '../services/BeatPointToScore'
import { TranscriptionManager } from '../services/TranscriptionManager'
import { exampleMidiSeq, sampleBPoints } from './testutils'
import { estimateGlobalKeySignature } from '../model/KeyFinder'

test("duration update", () => {
})

test('check online only score conversion', () => {
    const bpMeasures = beatPointsToMeasure(sampleBPoints)
    // console.debug(bpMeasures)
    const keySig = estimateGlobalKeySignature(exampleMidiSeq)
    const scoreMeasures = bpMeasureToScoreMeasures(bpMeasures, keySig)
    // console.debug(scoreMeasures)
    scoreMeasures.forEach((e, i) => {
        expect(e.timeSignature).toEqual([4, 4])
        expect(e.keySignature).toEqual(4)
        expect(e.number).toEqual(1 + i)
        expect(Number.isInteger(e.notes[0].onset)).toEqual(true)
        console.debug(e)
    })

    // console.debug(measureToNoteArr(scoreMeasures)) // Print this in python to check score
})