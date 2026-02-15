import React, { useEffect, useRef, useState } from "react";

interface ScoreDisplayProps {
  xml: string;
}

const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ xml }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const osmdRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);

  const renderTimeoutRef = useRef<number | null>(null);
  const isRenderingRef = useRef<boolean>(false);
  const pendingXmlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const lib = (window as any).opensheetmusicdisplay;
    const OSMD = lib
      ? lib.OpenSheetMusicDisplay
      : (window as any).OpenSheetMusicDisplay;

    if (!OSMD) {
      setError("Notation library failed to load. Check internet connection.");
      return;
    }

    try {
      // Initialize OSMD with explicit autobeam and coloring mode
      const osmd = new OSMD(containerRef.current, {
        autoResize: true,
        drawPartNames: false,
        drawTitle: false,
        drawSubtitle: false,
        drawComposer: false,
        renderLayout: "vertical",
        backend: "svg",
        fillEmptyMeasures: true,
        autoBeam: true, // Enable automatic beaming of notes
        coloringMode: 0, // 0 = XML (use color attributes from MusicXML)
        drawLyrics: false,
        drawFingerings: false,
      });

      osmdRef.current = osmd;

      // Configure global rules
      const rules = osmd.rules;
      rules.AutoBeam = true;
      rules.AutoBeamOptions.BeamMiddleOnHold = true;
      rules.AutoBeamOptions.BeamOverRests = false;
      rules.FixedMeasuresPerLine = 3;
      rules.EvenlySpreadMeasureWidths = true;
      rules.MinDistanceBetweenSystems = 40;
      rules.StaffDistance = 25;

      if (xml) updateScore(xml);
    } catch (err) {
      console.error("OSMD Init Error:", err);
      setError("Failed to initialize score renderer.");
    }

    return () => {
      if (renderTimeoutRef.current)
        window.clearTimeout(renderTimeoutRef.current);
    };
  }, []);

  const updateScore = async (content: string) => {
    if (!osmdRef.current) return;
    try {
      // Basic validation to prevent crashing on empty/malformed blocks
      if (
        !content.includes("<score-partwise") ||
        !content.includes("</score-partwise>")
      )
        return;

      await osmdRef.current.load(content);

      // Ensure zoom and render settings are maintained
      osmdRef.current.zoom = 0.85;

      osmdRef.current.render();
      setError(null);
    } catch (err) {
      // Silently suppress partial update errors during real-time transcription
      console.debug("Score update suppressed:", err);
    }
  };

  useEffect(() => {
    if (xml) updateScore(xml);
  }, [xml]);

  return (
    <div className="flex-1 flex flex-col bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden relative">
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${error ? "bg-red-500" : "bg-emerald-500 animate-pulse"}`}
          />
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Sync-Corrected Score View
          </h2>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#4F46E5]" />
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              On Beat
            </span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#F59E0B]" />
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Revised
            </span>
          </div>
          {error && (
            <span className="text-[10px] text-red-500 font-bold uppercase">
              {error}
            </span>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
        <div ref={containerRef} className="w-full mx-auto" />
      </div>
    </div>
  );
};

export default ScoreDisplay;
