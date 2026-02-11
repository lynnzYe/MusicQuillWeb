import React from "react";
import { ModelStatus } from "../services/ModelRegistry";

interface EngineStatusProps {
  models: ModelStatus[];
  beatProb: number;
  downbeatProb: number;
  isRecording: boolean;
}

const EngineStatus: React.FC<EngineStatusProps> = ({
  models,
  beatProb,
  downbeatProb,
  isRecording,
}) => {
  const nOnlineModel =
    models.length > 0 ? models.filter((m) => m.passedTest).length : 0;
  const overallOnlinePercent =
    models.length > 0 ? Math.round((nOnlineModel / models.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Beat Probability Box */}
      <section className="bg-indigo-600 rounded-2xl p-6 shadow-xl text-white">
        <p className="text-xl font-bold tracking-tight mb-4">
          Beat Probabilities
        </p>

        <div className="space-y-4">
          <div className="flex justify-between text-[10px] font-bold opacity-80">
            <span>Beat Probability</span>
            <span>{isRecording ? "Listening..." : "Idle"}</span>
          </div>
          <div className="h-1.5 bg-indigo-400/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{ width: `${beatProb * 100}%` }}
            />
          </div>

          <div className="flex justify-between text-[10px] font-bold opacity-80">
            <span>Downbeat Probability</span>
            <span>{isRecording ? "Listening..." : "Idle"}</span>
          </div>
          <div className="h-1.5 bg-indigo-400/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{ width: `${downbeatProb * 100}%` }}
            />
          </div>
        </div>
      </section>

      {/* Engine Status Box */}
      <section className="bg-indigo-600 rounded-2xl p-6 shadow-xl text-white">
        <p className="text-xl font-bold tracking-tight mb-4">Engine Status</p>

        <span className="text-[12px]">
          Online: {nOnlineModel} / {models.length} ({overallOnlinePercent}%)
        </span>
        <hr className="border-indigo-400/30 mt-3" />
        <div className="space-y-4 mt-4">
          {models.map((model) => (
            <div key={model.name} className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold opacity-80 mb-2">
                <span>{model.name}</span>
                <span>{model.passedTest ? "✅ Passed" : "❌ Failed"}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default EngineStatus;
