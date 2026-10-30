import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Square,
  Trash2,
  Music,
  Settings,
  Activity,
  Keyboard,
  Speaker,
  Download,
  Volume2,
  VolumeX,
} from "lucide-react";

import {
  ScoreState,
  RawMidiEvent,
  MidiPortInfo,
  ModelStatus,
} from "./src/types/types";
import EngineStatus from "./src/components/EngineStatus";
import { emptyMeasure } from "./src/services/TranscriptionEngines";
import { convertScoreToMusicXML } from "./src/services/MusicXMLGenerator";
import { midiManager } from "./src/services/MidiManager";
import { useSoundFont } from "./src/hooks/useSoundFont";
import ScoreDisplay from "./src/components/ScoreDisplay";
import {
  BEAT_THRES,
  DOWNBEAT_THRES,
  WAIT_TO_DOWNBEAT,
} from "./src/model/OnlineMBT";

// Import the new Manager instead of ModelRegistry
import { TranscriptionManager } from "./src/services/TranscriptionManager";

const App: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [xml, setXml] = useState<string>("");
  const [midiStatus, setMidiStatus] = useState<"connected" | "disconnected">(
    "disconnected",
  );
  const [modelStatus, setModelStatus] = useState<ModelStatus[]>([]);
  const [midiInputs, setInputs] = useState<MidiPortInfo[]>([]);
  const [midiOutputs, setOutputs] = useState<MidiPortInfo[]>([]);
  const [selectedInput, setSelectedInput] = useState<string>("");
  const [selectedOutput, setSelectedOutput] = useState<string>("none");
  const [playBeat, setPlayBeat] = useState<boolean>(true);

  const [currBeatProb, setCurrBeatProb] = useState<number>(0);
  const [currDownbeatProb, setCurrDownbeatProb] = useState<number>(0);

  // Worker manager to handle all ML inference / post processing
  const manager = useRef<TranscriptionManager | null>(null);

  const lastTimestamp = useRef(0);
  const downbeatHintRef = useRef(false);

  const isRecordingRef = useRef(isRecording);
  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  const playBeatRef = useRef(playBeat);
  useEffect(() => {
    playBeatRef.current = playBeat;
  }, [playBeat]);

  const {
    playNote,
    stopNote,
    stopAllNotes,
    handleCC,
    clickBeat,
    resume: resumeAudio,
  } = useSoundFont("acoustic_grand_piano");

  // Setup Transcription Manager
  useEffect(() => {
    if (!manager.current) {
      manager.current = new TranscriptionManager();
      manager.current.init();
    }

    // 1. Handle Initialization status
    manager.current.onInitDone = (statuses: ModelStatus[]) => {
      setModelStatus((prev) => {
        const map = new Map(prev.map((s) => [s.name, s]));

        statuses.forEach((s) => {
          map.set(s.name, s); // update or insert
        });

        return Array.from(map.values());
      });
    };

    // 2. Handle Score Rendering
    manager.current.onScoreUpdate = (scoreState: ScoreState) => {
      const generatedXml = convertScoreToMusicXML(scoreState);
      setXml(generatedXml);
    };

    // 3. Handle Metronome / UI Dials
    manager.current.onBeatProbUpdate = (
      beatProb: number,
      downbeatProb: number,
      event: RawMidiEvent,
    ) => {
      if (event.timestamp < lastTimestamp.current) {
        console.warn("Received async MIDI event");
      }

      // Heuristic: set to downbeat if exceeds k seconds
      if (event.timestamp - lastTimestamp.current > 1000 * WAIT_TO_DOWNBEAT) {
        console.info(
          `Assuming downbeat as waited more than ${WAIT_TO_DOWNBEAT} seconds`,
        );
        beatProb = 1;
        downbeatProb = 1;
      }
      lastTimestamp.current = event.timestamp;

      setCurrBeatProb(beatProb);
      setCurrDownbeatProb(downbeatProb);

      if (
        playBeatRef.current &&
        (beatProb > BEAT_THRES || downbeatProb > DOWNBEAT_THRES)
      ) {
        clickBeat(downbeatProb > DOWNBEAT_THRES);
      }
    };

    return () => {};
  }, [clickBeat]);

  useEffect(() => {
    let isMounted = true;
    if (!isMounted) return;

    const initMidi = async () => {
      const { inputs, outputs } = await midiManager.init();
      setInputs(inputs);
      setOutputs(outputs);
      if (inputs.length > 0) setMidiStatus("connected");
    };

    initMidi();

    const callback = (status: number, d1: number, d2: number) => {
      const type = status & 0xf0;
      if (type === 0x90 && d2 > 0) {
        noteOnRef.current(d1, d2);
      } else if (type === 0x80 || (type === 0x90 && d2 === 0)) {
        noteOffRef.current(d1);
      } else if (type === 0xb0) {
        controllerRef.current(d1, d2);
      }
    };

    midiManager.onMessage(callback);

    const handleFirstGesture = async () => {
      await resumeAudio();
      window.removeEventListener("click", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };

    window.addEventListener("click", handleFirstGesture);
    window.addEventListener("keydown", handleFirstGesture);

    manager.current?.init();
    setXml(convertScoreToMusicXML(emptyMeasure));

    return () => {
      isMounted = false;
      midiManager.offMessage(callback);
    };
  }, []);

  const toggleRecording = async () => {
    await resumeAudio();
    if (!isRecording) {
      manager.current?.reset();
      setXml(convertScoreToMusicXML(emptyMeasure));
    }
    setIsRecording(!isRecording);
  };

  const hintDownbeat = useCallback(() => {
    if (!isRecordingRef.current) return;
    downbeatHintRef.current = true;
    // if (playBeatRef.current) clickBeat(true);
  }, [clickBeat]);

  const sendNoteOn = useCallback(
    (pitch: number, velocity: number = 100) => {
      if (selectedOutput === "local") playNote(pitch, velocity);
      else if (selectedOutput === "none") {
      } // Do nothing
      else midiManager.send(0x90, pitch, velocity);
    },
    [selectedOutput, playNote],
  );

  const sendNoteOff = useCallback(
    (pitch: number) => {
      if (selectedOutput === "local") stopNote(pitch);
      else midiManager.send(0x80, pitch, 0);
    },
    [selectedOutput, stopNote],
  );

  const sendController = useCallback(
    (controllerNumber: number, value: number) => {
      if (selectedOutput === "local") handleCC(controllerNumber, value);
      else midiManager.send(0xb0, controllerNumber, value);
    },
    [selectedOutput, handleCC],
  );

  useEffect(() => {
    if (selectedOutput !== "local") stopAllNotes();
  }, [selectedOutput, stopAllNotes]);

  // Entry point for Instananeous PM2S
  const noteOn = useCallback(
    (inputPitch: number, velocity: number = 100) => {
      sendNoteOn(inputPitch, velocity); // First route the MIDI event to synthesizer
      if (!isRecordingRef.current) return;

      const event: RawMidiEvent = {
        pitch: inputPitch,
        velocity: velocity,
        timestamp: performance.now(),
        type: "on",
      };

      // Pass the hint down to the manager
      manager.current?.sendMidi(event, downbeatHintRef.current); // Then pass the event to TranscriptionEngine
      if (downbeatHintRef.current) downbeatHintRef.current = false;
    },
    [sendNoteOn],
  );

  const noteOff = useCallback(
    (inputPitch: number) => {
      sendNoteOff(inputPitch);
      if (!isRecordingRef.current) return;

      manager.current?.sendMidi({
        pitch: inputPitch,
        velocity: 0,
        timestamp: performance.now(),
        type: "off",
      });
    },
    [sendNoteOff],
  );

  const controllerChange = useCallback(
    (controllerNumber: number, value: number) => {
      sendController(controllerNumber, value);
      if (value >= 64) hintDownbeat();
    },
    [sendController, hintDownbeat],
  );

  const noteOnRef = useRef(noteOn);
  const noteOffRef = useRef(noteOff);
  const controllerRef = useRef(controllerChange);

  useEffect(() => {
    noteOnRef.current = noteOn;
    noteOffRef.current = noteOff;
    controllerRef.current = controllerChange;
  }, [noteOn, noteOff, controllerChange]);

  const handleInputSourceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedInput(e.target.value);
    midiManager.setInput(e.target.value);
  };

  const handleOutputDestChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedOutput(e.target.value);
    midiManager.setOutput(e.target.value);
  };

  const handleToggleModel = (index: number) => {
    const targetModel = modelStatus[index];
    if (targetModel.name !== "OfflineMBT") return;
    const newStatus = !targetModel.enabled;

    setModelStatus((prev) =>
      prev.map((m, i) => (i === index ? { ...m, enabled: newStatus } : m)),
    );
    manager.current?.setOfflineStatus(newStatus);
  };

  const clearScore = () => {
    manager.current?.reset();
    setXml(convertScoreToMusicXML(emptyMeasure));
    setCurrBeatProb(0);
    setCurrDownbeatProb(0);
  };

  const exportXml = () => {
    if (!xml) return;
    const blob = new Blob([xml], {
      type: "application/vnd.recordare.musicxml+xml",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `piano_transcription_${new Date().getTime()}.musicxml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const togglePlayBeat = () => {
    setPlayBeat(!playBeat);
  };

  const debugBeat = () => {
    clickBeat(Math.random() > 0.5);
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="h-16 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-indigo-100 shadow-lg">
            <Music size={20} />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-slate-900 leading-none">
              Music Quill
            </h1>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Instantaneous PM2S Transcription Engine
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-full">
            <div
              className={`w-2 h-2 rounded-full ${midiStatus === "connected" ? "bg-emerald-500" : "bg-red-500"}`}
            />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
              MIDI {midiStatus.toUpperCase()}
            </span>
          </div>

          <button
            onClick={toggleRecording}
            className={`flex items-center gap-2 px-6 py-2 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-lg ${
              isRecording
                ? "bg-rose-500 text-white shadow-rose-200 animate-pulse"
                : "bg-indigo-600 text-white shadow-indigo-200 hover:bg-indigo-700"
            }`}
          >
            {isRecording ? (
              <Square size={16} fill="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" />
            )}
            {isRecording ? "STOP" : "START RECORDING"}
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 flex gap-6 p-6 overflow-hidden">
        {/* Left Control Bar */}
        <aside className="w-80 flex flex-col gap-6 shrink-0 overflow-y-auto pr-2 custom-scrollbar">
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4">
              <Settings size={16} className="text-slate-400" />
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                MIDI Settings
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1.5 flex items-center gap-1">
                  <Keyboard size={12} /> MIDI Input Source
                </label>
                <select
                  value={selectedInput}
                  onChange={handleInputSourceChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                >
                  <option value="">Select MIDI Input...</option>
                  {midiInputs.length === 0 ? (
                    <option value="">No Devices Found</option>
                  ) : (
                    midiInputs.map((input) => (
                      <option key={input.id} value={input.id}>
                        {input.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1.5 flex items-center gap-1">
                  <Speaker size={12} /> Audio Output / Router
                </label>
                <select
                  value={selectedOutput}
                  onChange={handleOutputDestChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                >
                  <option value="none">None</option>
                  <option value="local">Local Grand Piano</option>
                  {midiOutputs.map((output) => (
                    <option key={output.id} value={output.id}>
                      {output.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <EngineStatus
            models={modelStatus}
            beatProb={currBeatProb}
            downbeatProb={currDownbeatProb}
            isRecording={isRecording}
            onToggleModel={handleToggleModel}
          />

          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4">
              <Activity size={16} className="text-slate-400" />
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Actions
              </h3>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={clearScore}
                className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-slate-100 transition-colors"
              >
                <Trash2 size={14} className="text-slate-400" />
                Clear Current Notes
              </button>
              <button
                onClick={togglePlayBeat}
                className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-slate-100 transition-colors"
              >
                {playBeat ? <VolumeX size={14} /> : <Volume2 size={14} />}
                {playBeat ? "Mute Beat" : "Play Beat"}
              </button>
              {/* <button
                onClick={debugBeat}
                className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-slate-100 transition-colors"
              >
                Debug beat volume
              </button> */}
              <button
                onClick={exportXml}
                className="w-full py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-indigo-100 transition-colors"
              >
                <Download size={14} />
                Download MusicXML
              </button>
            </div>
          </section>
        </aside>

        {/* Score Display Area */}
        <ScoreDisplay xml={xml} />
      </main>
    </div>
  );
};

export default App;
