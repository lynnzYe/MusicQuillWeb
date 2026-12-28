import { expect, test } from 'vitest'
import { BeatPoint } from '../types/types'
import { beatPointsToMeasure, bpMeasureToScoreMeasures, measureToNoteArr } from '../services/BeatPointToScore'
import { TranscriptionManager } from '../services/TranscriptionManager'
import { exampleMidiSeq, sampleBPoints } from './testutils'
import { estimateGlobalKeySignature } from '../model/KeyFinder'
import { midiToSpelledPitch } from '../services/MusicXMLGenerator'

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
        // console.debug(e)
    })

    // console.debug(measureToNoteArr(scoreMeasures)) // Print this in python to check score
})

test('check note spelling base', () => {
    var { step, alter, octave } = midiToSpelledPitch(60, 0)
    expect([step, alter]).toEqual(["C", 0])

    var { step, alter, octave } = midiToSpelledPitch(61, 0)
    expect([step, alter]).toEqual(["C", 1])

    var { step, alter, octave } = midiToSpelledPitch(63, 0)
    expect([step, alter]).toEqual(["E", -1])

    var { step, alter, octave } = midiToSpelledPitch(66, 0)
    expect([step, alter]).toEqual(["F", 1])

    var { step, alter, octave } = midiToSpelledPitch(68, 0)
    expect([step, alter]).toEqual(["G", 1])

    var { step, alter, octave } = midiToSpelledPitch(70, 0)
    expect([step, alter]).toEqual(["B", -1])
})

test('check note spelling sharps', () => {
    var { step, alter, octave } = midiToSpelledPitch(60, 4) // E major
    expect([step, alter]).toEqual(["B", 1]) // Though sometimes we prefer bC - for bVI, prioritize minor key which uses B#

    var { step, alter, octave } = midiToSpelledPitch(61, 4)
    expect([step, alter]).toEqual(["C", 1])

    var { step, alter, octave } = midiToSpelledPitch(63, 4)
    expect([step, alter]).toEqual(["D", 1])

    var { step, alter, octave } = midiToSpelledPitch(66, 4)
    expect([step, alter]).toEqual(["F", 1])

    var { step, alter, octave } = midiToSpelledPitch(68, 4)
    expect([step, alter]).toEqual(["G", 1])

    var { step, alter, octave } = midiToSpelledPitch(70, 4)
    expect([step, alter]).toEqual(["A", 1])

    var { step, alter, octave } = midiToSpelledPitch(65, 4)
    expect([step, alter]).toEqual(["E", 1])

    var { step, alter, octave } = midiToSpelledPitch(67, 4)
    expect([step, alter]).toEqual(["G", 0])

    var { step, alter, octave } = midiToSpelledPitch(70, 4)
    expect([step, alter]).toEqual(["A", 1])

    var { step, alter, octave } = midiToSpelledPitch(74, 4)
    expect([step, alter]).toEqual(["D", 0])
})


test('check note spelling flats', () => {
    var { step, alter, octave } = midiToSpelledPitch(60, -4) // Ab major
    expect([step, alter]).toEqual(["C", 0]) // Though sometimes we prefer bC - for bVI, prioritize minor key which uses B#
    
    var { step, alter, octave } = midiToSpelledPitch(61, -4)
    expect([step, alter]).toEqual(["D", -1])
    
    var { step, alter, octave } = midiToSpelledPitch(63, -4)
    expect([step, alter]).toEqual(["E", -1])
    
    var { step, alter, octave } = midiToSpelledPitch(66, -4)
    expect([step, alter]).toEqual(["G", -1])
    
    var { step, alter, octave } = midiToSpelledPitch(68, -4)
    expect([step, alter]).toEqual(["A", -1])
    
    var { step, alter, octave } = midiToSpelledPitch(70, -4)
    expect([step, alter]).toEqual(["B", -1])
    
    var { step, alter, octave } = midiToSpelledPitch(69, -4)
    expect([step, alter]).toEqual(["A", 0])
    
    var { step, alter, octave } = midiToSpelledPitch(71, -4)
    expect([step, alter]).toEqual(["C", -1])

    var { step, alter, octave } = midiToSpelledPitch(74, -4)
    expect([step, alter]).toEqual(["D", 0])

    var { step, alter, octave } = midiToSpelledPitch(76, -4)
    expect([step, alter]).toEqual(["E", 0])
    
    var { step, alter, octave } = midiToSpelledPitch(67, -4)
    expect([step, alter]).toEqual(["G", 0])
    
    // console.debug(step, alter)
})