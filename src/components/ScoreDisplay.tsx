import React, { useEffect, useRef, useState } from "react";

/**
 * ScoreDisplay is a React component which repaints the score to the DOM whenever xml is updated
 * - It depends on OSMD, requires DOM, and can take 200ms+ for painting large score
 */

interface ScoreDisplayProps {
  xml: string;
}
const OSMD_THROTTLE_UPDATE_MS = 150;

const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ xml }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const osmdRef = useRef<any>(null);
  const renderTimeoutRef = useRef<number | null>(null);
  const isRenderingRef = useRef<boolean>(false);
  const pendingXmlRef = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const throttleRef = useRef<number | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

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
      const osmd = new OSMD(containerRef.current, {
        autoResize: true,
        drawPartNames: false,
        drawTitle: false,
        drawSubtitle: false,
        drawComposer: false,
        renderLayout: "vertical",
        backend: "canvas",
        fillEmptyMeasures: true,
        autoBeam: true,
        coloringMode: 0,
        drawLyrics: false,
        drawFingerings: false,
      });

      osmdRef.current = osmd;

      const rules = osmd.rules;

      // 1. DISABLE EVEN SPREADING
      // This is the most important fix. If true, OSMD forces measures to be equal width,
      // which crushes dense measures and stretches sparse ones.
      rules.EvenlySpreadMeasureWidths = false;

      // 2. RHYTHMIC SPACING
      // Increase these to add more "air" between notes based on their duration
      rules.VoiceSpacingAddend = 5.0; // Extra space for every note
      rules.VoiceSpacingMultiplier = 1.4; // Multiplier for rhythmic duration spacing

      // 3. MINIMUM BOUNDARIES
      // Force notes to stay away from each other
      rules.MinimumNoteDistance = 12.0;
      rules.PreferredNoteDistance = 15.0;
      rules.NoteToNoteMargin = 8.0;

      // 4. MEASURE PADDING
      // Since EvenlySpreadMeasureWidths is false, these margins are now respected.
      rules.MeasureLeftDistance = 15.0; // Padding after the left barline
      rules.MeasureRightDistance = 15.0; // Padding before the right barline

      // 5. VERTICAL SPACING
      rules.StaffDistance = 40;
      rules.MinDistanceBetweenSystems = 60;
      rules.BetweenStaffDistance = 20;

      osmd.setOptions({
        drawInvisibleControls: false,
        drawHiddenNotes: false,
      });

      if (xml) updateScore(xml);
    } catch (err) {
      console.error("OSMD Init Error:", err);
      setError("Failed to initialize score renderer.");
    }

    return () => {
      if (renderTimeoutRef.current)
        window.clearTimeout(renderTimeoutRef.current);
      if (osmdRef.current) {
        try {
          osmdRef.current.clear();
        } catch (e) {}
      }
    };
  }, []);

  const isNearBottom = () => {
    const el = scrollRef.current;
    if (!el) return false;

    const threshold = 120; // px
    return el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
  };

  const performRender = async (content: string) => {
    if (!osmdRef.current || isRenderingRef.current) {
      pendingXmlRef.current = content;
      return;
    }

    isRenderingRef.current = true;
    try {
      if (
        !content.includes("<score-partwise") ||
        !content.includes("</score-partwise>")
      )
        return;
      const shouldAutoScroll = isNearBottom();

      osmdRef.current.clear(); // address Too many active WebGL contexts. Oldest context will be lost.
      await osmdRef.current.load(content);
      // Zoom factor: Lower zoom gives more space for the wide measures we are creating
      osmdRef.current.zoom = 0.75;
      osmdRef.current.render();
      requestAnimationFrame(() => {
        const el = scrollRef.current;
        if (!el || !shouldAutoScroll) return;

        el.scrollTop = el.scrollHeight;
      });
      setError(null);
    } catch (err) {
      console.debug("Score update suppressed:", err);
    } finally {
      isRenderingRef.current = false;
      if (pendingXmlRef.current) {
        const next = pendingXmlRef.current;
        pendingXmlRef.current = null;
        performRender(next);
      }
    }
  };

  const updateScore = (content: string) => {
    performRender(content);
  };

  useEffect(() => {
    if (!xml) return;

    if (throttleRef.current) {
      window.clearTimeout(throttleRef.current);
    }

    throttleRef.current = window.setTimeout(() => {
      updateScore(xml);
    }, OSMD_THROTTLE_UPDATE_MS);

    return () => {
      if (throttleRef.current) {
        window.clearTimeout(throttleRef.current);
      }
    };
  }, [xml]);

  return (
    <div className="flex-1 flex flex-col bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden relative">
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${error ? "bg-red-500" : "bg-emerald-500 animate-pulse"}`}
          />
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Score Viewport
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
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white"
      >
        <div ref={containerRef} className="w-full mx-auto" />
      </div>
    </div>
  );
};

export default ScoreDisplay;
