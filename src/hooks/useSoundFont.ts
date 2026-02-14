
import { useState, useEffect, useCallback, useRef } from 'react';
import Soundfont, { InstrumentName, Player } from 'soundfont-player';

export interface UseSoundFontReturn {
  isLoaded: boolean;
  playNote: (midiPitch: number, velocity?: number) => void;
  stopNote: (midiPitch: number) => void;
  handleCC: (controllerNumber: number, value: number) => void;
  clickBeat: (downbeat: boolean) => void;
  stopAllNotes: () => void;
  resume: () => Promise<void>;
}

export const useSoundFont = (instrument: InstrumentName = 'acoustic_grand_piano'): UseSoundFontReturn => {
  const [isLoaded, setIsLoaded] = useState(false);
  const playerRef = useRef<Player | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeNotesRef = useRef<Map<number, any>>(new Map());
  const sustainRef = useRef<boolean>(false);
  const sustainedNotesRef = useRef<Set<number>>(new Set());
  const masterGainRef = useRef<GainNode | null>(null);
  const modulationRef = useRef<number>(0);

  // Metronome clicking
  const lastBeatClickTimeRef = useRef<number>(0);
  const lastDownbeatClickTimeRef = useRef<number>(0);



  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass =
        window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioContextClass();
    }
    return audioCtxRef.current;
  };

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const ctx = getAudioContext();

        // Create master gain
        const masterGain = ctx.createGain();
        masterGain.gain.value = 1;
        masterGain.connect(ctx.destination);
        masterGainRef.current = masterGain;

        // Load instrument and route into master gain
        const player = await Soundfont.instrument(ctx, instrument, {
          destination: masterGain,
        });

        if (mounted) {
          playerRef.current = player;
          setIsLoaded(true);
        }
      } catch (err) {
        console.error("Soundfont failed to load:", err);
      }
    };


    init();

    return () => {
      mounted = false;
      playerRef.current?.stop();
    };
  }, [instrument]);


  const resume = useCallback(async () => {
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
  }, []);

  const playNote = useCallback((pitch: number, velocity: number = 100) => {
    if (!playerRef.current || !audioCtxRef.current) return;

    // We don't call resume() here to avoid the "burst" effect of queued notes.
    // Instead, the App should ensure the context is resumed on a user gesture.
    if (audioCtxRef.current.state !== 'running') return;

    // Stop existing note if it's already playing to avoid overlapping same-pitch instances
    const existing = activeNotesRef.current.get(pitch);
    if (existing) {
      existing.stop();
    }

    const note = playerRef.current.play(pitch.toString(), undefined, { gain: velocity / 127 });
    activeNotesRef.current.set(pitch, note);
  }, []);

  const stopNote = useCallback((pitch: number) => {
    const note = activeNotesRef.current.get(pitch);
    if (!note) return;

    if (sustainRef.current) {
      sustainedNotesRef.current.add(pitch);
      return;
    }

    note.stop();
    activeNotesRef.current.delete(pitch);
  }, []);

  const handleCC = useCallback(
    (controllerNumber: number, value: number) => {
      if (!audioCtxRef.current || audioCtxRef.current.state !== "running") return;

      switch (controllerNumber) {
        case 7: // Volume
          masterGainRef.current?.gain.setValueAtTime(
            value / 127,
            audioCtxRef.current.currentTime
          );
          break;

        case 64: // Sustain pedal
          sustainRef.current = value >= 64;

          // If pedal released, stop sustained notes
          if (!sustainRef.current) {
            sustainedNotesRef.current.forEach((pitch) => {
              const note = activeNotesRef.current.get(pitch);
              note?.stop();
              activeNotesRef.current.delete(pitch);
            });
            sustainedNotesRef.current.clear();
          }
          break;

        case 1: // Mod wheel
          modulationRef.current = value / 127;
          break;

        default:
          break;
      }
    },
    [],
  );
  const clickBeat = useCallback(
    (downbeat: boolean, cooldownMs: number = 70) => {
      if (!audioCtxRef.current || audioCtxRef.current.state !== "running") return;

      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;
      const nowMs = now * 1000;

      const frequency = downbeat ? 1000 : 500;

      if (downbeat) {
        if (nowMs - lastDownbeatClickTimeRef.current < cooldownMs) return;
        lastDownbeatClickTimeRef.current = nowMs;
      } else {
        if (
          nowMs - lastBeatClickTimeRef.current < cooldownMs ||
          nowMs - lastDownbeatClickTimeRef.current < cooldownMs
        ) {
          return;
        }
        lastBeatClickTimeRef.current = nowMs;
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.frequency.value = frequency;
      osc.type = "triangle"; // smoother than square

      // --- Envelope ---
      const attack = 0.02;   // 2ms
      const decay = 0.1;     // 40ms

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.05, now + attack); // peak level
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      // Route through master gain
      if (masterGainRef.current) {
        osc.connect(gain).connect(masterGainRef.current);
      } else {
        osc.connect(gain).connect(ctx.destination);
      }

      osc.start(now);
      osc.stop(now + decay + 0.01);
    },
    [],
  );

  const stopAllNotes = useCallback(() => {
    activeNotesRef.current.forEach((note) => {
      note?.stop();
    });
    activeNotesRef.current.clear();
    sustainedNotesRef.current.clear();
  }, []);


  return { isLoaded, playNote, stopNote, stopAllNotes, handleCC, clickBeat, resume };
};
