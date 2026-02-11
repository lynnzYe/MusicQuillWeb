
import { useState, useEffect, useCallback, useRef } from 'react';
import Soundfont, { InstrumentName, Player } from 'soundfont-player';

export interface UseSoundFontReturn {
  isLoaded: boolean;
  playNote: (midiPitch: number, velocity?: number) => void;
  stopNote: (midiPitch: number) => void;
  stopAllNotes: () => void;
  resume: () => Promise<void>;
}

export const useSoundFont = (instrument: InstrumentName = 'acoustic_grand_piano'): UseSoundFontReturn => {
  const [isLoaded, setIsLoaded] = useState(false);
  const playerRef = useRef<Player | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeNotesRef = useRef<Map<number, any>>(new Map());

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
        const player = await Soundfont.instrument(ctx, instrument);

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
    if (note) {
      note.stop();
      activeNotesRef.current.delete(pitch);
    }
  }, []);

  const stopAllNotes = useCallback(() => {
    activeNotesRef.current.forEach((note) => {
      if (note && note.stop) {
        note.stop();
      }
    });
    activeNotesRef.current.clear();
  }, []);

  return { isLoaded, playNote, stopNote, stopAllNotes, resume };
};
