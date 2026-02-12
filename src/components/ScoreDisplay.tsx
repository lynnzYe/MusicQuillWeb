import React, { useEffect, useRef, useState } from "react";

interface ScoreDisplayProps {
  xml: string;
}

const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ xml }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const osmdRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // The OSMD library typically exports to 'opensheetmusicdisplay' in UMD builds
    const lib = (window as any).opensheetmusicdisplay;
    const OSMD = lib
      ? lib.OpenSheetMusicDisplay
      : (window as any).OpenSheetMusicDisplay;

    if (!OSMD) {
      console.error(
        "OSMD library not found in window. Attempted 'opensheetmusicdisplay.OpenSheetMusicDisplay' and 'OpenSheetMusicDisplay'",
      );
      setError("Library failed to load");
      return;
    }

    try {
      const osmd = new OSMD(containerRef.current, {
        autoResize: true,
        drawPartNames: false,
        drawTitle: false,
        drawSubtitle: false,
        drawComposer: false,
        renderLayout: "vertical",
        backend: "svg",
        fillEmptyMeasures: true,
      });

      osmdRef.current = osmd;

      if (xml) {
        updateScore(xml);
      }
    } catch (err) {
      console.error("Failed to initialize OSMD:", err);
      setError("Initialization failed");
    }
  }, []);

  const updateScore = async (content: string) => {
    if (!osmdRef.current) return;
    try {
      // Optimization: OSMD can sometimes hang if XML is extremely broken.
      // We check for minimal valid MusicXML structure.
      if (
        !content.includes("<score-partwise") ||
        !content.includes("</score-partwise>")
      ) {
        return;
      }

      await osmdRef.current.load(content);

      const rules = osmdRef.current.rules;

      // Layout: 3 measures per line
      osmdRef.current.zoom = 0.65;
      rules.FixedMeasuresPerLine = 3;
      rules.EvenlySpreadMeasureWidths = true;

      // Spacing: Professional distances
      rules.MinDistanceBetweenSystems = 45;
      rules.MinDistanceBetweenAdjoiningSystems = 35;
      rules.StaffDistance = 20;

      // Auto-Beaming Logic: Explicitly trigger the internal engine
      rules.AutoBeam = true;
      rules.BeamEighthNotes = true; // Crucial for eighth note groups
      rules.AutoBeamOptions = {
        beam_middle_onsets: true, // Allows 4 16ths to be grouped together in one beat
        beam_double_notes: true, // Beams pairs of 8ths/16ths
        groups: [[2, 2, 2, 2]], // In 4/4, group by the 4 beats (2 eighths per beat)
        maintain_stem_directions: false, // Let OSMD choose best directions for beams
      };

      osmdRef.current.render();
      setError(null);
    } catch (err) {
      // We log but don't crash UI, as partial transcriptions often yield temporary XML errors
      console.debug("OSMD partial update suppressed:", err);
    }
  };

  useEffect(() => {
    if (xml) {
      updateScore(xml);
    }
  }, [xml]);

  return (
    <div className="flex-1 flex flex-col bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden relative">
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${error ? "bg-red-500" : "bg-indigo-500 animate-pulse"}`}
          />
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Score Viewport
          </h2>
        </div>
        {error && (
          <span className="text-[10px] text-red-500 font-bold uppercase">
            {error}
          </span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-8 scroll-smooth custom-scrollbar bg-white">
        <div
          ref={containerRef}
          className="w-full mx-auto"
          style={{ minHeight: "800px" }}
        />
      </div>
    </div>
  );
};

export default ScoreDisplay;
