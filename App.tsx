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
} from "lucide-react";

import { ScoreState, RawMidiEvent, MidiPortInfo } from "./src/types";
import { TranscriptionEngine } from "./src/services/TranscriptionEngine";
import { MusicXMLGenerator } from "./src/services/MusicXMLGenerator";
import { MidiManager } from "./src/services/MidiManager";
import { useSoundFont } from "./src/hooks/useSoundFont";
import ScoreDisplay from "./src/components/ScoreDisplay";

const App: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [xml, setXml] = useState<string>("");
  const [midiStatus, setMidiStatus] = useState<"connected" | "disconnected">(
    "disconnected",
  );
  const [inputs, setInputs] = useState<MidiPortInfo[]>([]);
  const [outputs, setOutputs] = useState<MidiPortInfo[]>([]);
  const [selectedInput, setSelectedInput] = useState<string>("");
  const [selectedOutput, setSelectedOutput] = useState<string>("local");

  const engineRef = useRef(new TranscriptionEngine());
  const midiManagerRef = useRef<MidiManager | null>(null);

  // Use a ref for recording state to access inside the stable MIDI callback
  const isRecordingRef = useRef(isRecording);
  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  const {
    playNote,
    stopNote,
    isLoaded: soundfontLoaded,
    resume: resumeAudio,
  } = useSoundFont("acoustic_grand_piano");

  // Handle updates from engine (Throttled via block detection)
  const onEngineUpdate = useCallback((state: ScoreState) => {
    const generatedXml = MusicXMLGenerator.generate(state);
    setXml(generatedXml);
  }, []);

  const triggerNoteOn = useCallback((pitch: number, velocity: number = 100) => {
    midiManagerRef.current?.send(0x90, pitch, velocity);
  }, []);

  const triggerNoteOff = useCallback((pitch: number) => {
    midiManagerRef.current?.send(0x80, pitch, 0);
  }, []);

  const noteOn = useCallback(
    (inputPitch: number, velocity: number = 100) => {
      // May do additional stuff here?, like run beat tracker
      triggerNoteOn(inputPitch, velocity);
    },
    [triggerNoteOn],
  );

  const noteOff = useCallback(
    (inputPitch: number) => {
      triggerNoteOff(inputPitch);
    },
    [triggerNoteOff],
  );

  const noteOnRef = useRef(noteOn);
  const noteOffRef = useRef(noteOff);
  useEffect(() => {
    noteOnRef.current = noteOn;
    noteOffRef.current = noteOff;
  }, [noteOn, noteOff]);

  // MIDI Initialization (run once)
  useEffect(() => {
    if (midiManagerRef.current) return; // prevent StrictMode double-init

    const manager = new MidiManager();
    midiManagerRef.current = manager;

    const initMidi = async () => {
      await manager.init();
      setInputs(manager.getInputs());
      setOutputs(manager.getOutputs());

      if (inputs.length > 0) {
        setSelectedInput(inputs[0].id);
        manager.setInput(inputs[0].id);
        setMidiStatus("connected");
      }

      manager.setOutput("local");

      manager.onMessage((status, d1, d2) => {
        const type = status & 0xf0;
        if (type === 0x90 && d2 > 0) {
          noteOnRef.current(d1, d2);
        } else if (type === 0x80 || (type === 0x90 && d2 === 0)) {
          noteOffRef.current(d1);
        }
      });

      // Initialize viewport
      const initialState = engineRef.current.getScoreState();
      setXml(MusicXMLGenerator.generate(initialState));
    };

    initMidi();
  }, [playNote, stopNote, onEngineUpdate]);

  const toggleRecording = async () => {
    // Crucial: Resume AudioContext on user gesture
    await resumeAudio();

    if (!isRecording) {
      // Start - clear previous transcription
      engineRef.current.reset();
      setXml(MusicXMLGenerator.generate(engineRef.current.getScoreState()));
    }
    setIsRecording(!isRecording);
  };

  const handleInputSourceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedInput(id);
    midiManagerRef.current?.setInput(id);
  };

  const handleOutputDestChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedOutput(id);
    midiManagerRef.current?.setOutput(id);
  };

  const clearScore = () => {
    engineRef.current.reset();
    setXml(MusicXMLGenerator.generate(engineRef.current.getScoreState()));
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
              LivePianoScore
            </h1>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Real-time Transcription Engine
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
                Hardware Settings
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
                  {inputs.length === 0 ? (
                    <option value="">No Devices Found</option>
                  ) : (
                    inputs.map((input) => (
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
                  <option value="local">Local Grand Piano</option>
                  {outputs.map((output) => (
                    <option key={output.id} value={output.id}>
                      {output.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4">
              <Activity size={16} className="text-slate-400" />
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Transcription Actions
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
                onClick={exportXml}
                className="w-full py-2.5 px-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-indigo-100 transition-colors"
              >
                <Download size={14} />
                Download MusicXML
              </button>
            </div>
          </section>

          <section className="bg-indigo-600 rounded-2xl p-6 shadow-xl text-white">
            <h3 className="text-[10px] font-black opacity-60 uppercase tracking-widest mb-1">
              Engine Status
            </h3>
            <p className="text-xl font-bold tracking-tight mb-4">
              Active Online Transcriber
            </p>
            <div className="space-y-3">
              <div className="flex justify-between text-[10px] font-bold opacity-80">
                <span>Beat Probability</span>
                <span>{isRecording ? "Listening..." : "Idle"}</span>
              </div>
              <div className="h-1.5 bg-indigo-400/30 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-white transition-all duration-300 ${isRecording ? "w-4/5" : "w-0"}`}
                />
              </div>
              <p className="text-[10px] leading-relaxed opacity-70 font-medium">
                Input MIDI is currently routed through an online beat tracker
                with multi-onset probability inference.
              </p>
            </div>
          </section>

          <div className="flex-1 flex flex-col justify-end">
            <div className="bg-slate-200/50 rounded-xl p-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">
                System Log
              </p>
              <div className="h-24 font-mono text-[9px] text-slate-500 overflow-y-auto bg-white/50 p-2 rounded border border-slate-200">
                {isRecording
                  ? "> ENGINE_START: Listening for MIDI events..."
                  : "> ENGINE_IDLE: Select input and start recording."}
                {inputs.length > 0 && (
                  <>
                    <br /> MIDI_PORT_ACTIVE:{" "}
                    {inputs.find((i) => i.id === selectedInput)?.name}
                  </>
                )}
                {soundfontLoaded && (
                  <>
                    <br /> AUDIO_SYSTEM_READY: Grand Piano loaded
                  </>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Score Display Area */}
        <ScoreDisplay xml={xml} />
      </main>
    </div>
  );
};

export default App;
