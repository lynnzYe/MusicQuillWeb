import React from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { BEAT_THRES, DOWNBEAT_THRES } from "../model/OnlineMBT";
import { ModelStatus } from "../types/types";

interface EngineStatusProps {
  models: ModelStatus[];
  beatProb: number;
  downbeatProb: number;
  isRecording: boolean;
  onToggleModel?: (index: number) => void; // Added this callback
}

const EngineStatus: React.FC<EngineStatusProps> = ({
  models,
  beatProb,
  downbeatProb,
  isRecording,
  onToggleModel,
}) => {
  return (
    <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col gap-6">
      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
          Inference Status
        </h3>
        <div className="space-y-2">
          {models.length === 0 ? (
            // This shows while loadAll() is still fetching/initializing the dictionary
            <div className="flex items-center gap-2 py-2 opacity-50">
              <Loader2 size={12} className="animate-spin text-slate-400" />
              <span className="text-[11px] italic text-slate-500">
                Discovering inference engines...
              </span>
            </div>
          ) : (
            models.map((m, i) => (
              <div
                key={i}
                className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0"
              >
                {/* Left Side: Status + Name */}
                <div className="flex items-center gap-3">
                  <div className="w-4 flex justify-center">
                    {m.passedTest ? (
                      <CheckCircle2 size={12} className="text-emerald-500" />
                    ) : (
                      <Loader2
                        size={12}
                        className="text-amber-500 animate-spin"
                      />
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-medium transition-colors ${
                      m.enabled ? "text-slate-800" : "text-slate-400"
                    }`}
                  >
                    {m.name}
                  </span>
                </div>

                {/* Right Side: Toggle Button */}
                <button
                  onClick={() => onToggleModel?.(i)}
                  disabled={!m.passedTest}
                  className={`
        relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none
        ${!m.passedTest ? "opacity-30 cursor-not-allowed" : "opacity-100"}
        ${m.enabled ? "bg-emerald-500" : "bg-slate-200"}
      `}
                >
                  <span
                    className={`
          inline-block h-2.5 w-2.5 transform rounded-full bg-white transition duration-200 ease-in-out
          ${m.enabled ? "translate-x-3.5" : "translate-x-1"}
        `}
                  />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">
          Metrical Confidence
        </h3>
        <div className="space-y-4">
          {/* Beat */}
          <div className="space-y-1.5 relative">
            <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
              <span>Beat Probability</span>
              <span>{(beatProb * 100).toFixed(0)}%</span>
            </div>
            <div className="h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100 relative">
              {/* Threshold marker */}
              <div
                className="absolute top-0 h-full w-[1px] bg-red-500"
                style={{ left: `${BEAT_THRES * 100}%` }}
              />
              {/* Progress bar */}
              <div
                className="h-full transition-all duration-75"
                style={{
                  width: `${beatProb * 100}%`,
                  backgroundColor:
                    beatProb >= BEAT_THRES ? "#6366f1" : "#bdc8ff", // Indigo vs lighter indigo
                }}
              />
            </div>
          </div>

          {/* Downbeat */}
          <div className="space-y-1.5 relative">
            <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
              <span>Downbeat Probability</span>
              <span>{(downbeatProb * 100).toFixed(0)}%</span>
            </div>
            <div className="h-2 bg-slate-50 rounded-full overflow-hidden border border-slate-100 relative">
              {/* Threshold marker */}
              <div
                className="absolute top-0 h-full w-[1px] bg-red-500"
                style={{ left: `${DOWNBEAT_THRES * 100}%` }}
              />
              {/* Progress bar */}
              <div
                className="h-full transition-all duration-75"
                style={{
                  width: `${downbeatProb * 100}%`,
                  backgroundColor:
                    downbeatProb >= DOWNBEAT_THRES ? "#10b981" : "#c6ecdd", // Emerald vs lighter emerald
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* {isRecording && (
        <div className="flex items-center gap-2 px-3 py-2 bg-rose-50 rounded-lg text-rose-600 border border-rose-100">
          <Activity size={12} className="animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-tight">
            Capturing Live MIDI Stream
          </span>
        </div>
      )} */}
    </section>
  );
};

const Activity = ({ size, className }: { size: number; className: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

export default EngineStatus;
