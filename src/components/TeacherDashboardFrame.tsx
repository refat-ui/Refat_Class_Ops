import React, { useRef, useState, useEffect, useCallback } from "react";
import { Maximize2, Minimize2, ExternalLink, RefreshCw, GraduationCap } from "lucide-react";

// Served through our own address (see the rewrites in vercel.json and the proxy in server.ts)
const TEACHER_URL = "/teacher-assign";
const TEACHER_DIRECT_URL = "https://live-class-monitor.vercel.app/teacher-assign";

/**
 * Embeds the Teacher Dashboard Overview (a separate app) inside this site via an iframe.
 *
 * Notes on login: browsers block the cookies of a different site inside an iframe, which made
 * sign-in loop back to the login page. Loading the app through our own address keeps its
 * session first-party. "Open in new tab" goes to the app directly and has a separate sign-in.
 */
export const TeacherDashboardFrame: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Native browser fullscreen (covers the whole screen, hides the OS chrome)
  const [nativeFs, setNativeFs] = useState(false);
  // Fallback "maximize within the browser window" when native fullscreen is unavailable
  const [manualFs, setManualFs] = useState(false);
  const expanded = nativeFs || manualFs;

  useEffect(() => {
    const onChange = () => setNativeFs(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Esc closes the manual (non-native) fullscreen too
  useEffect(() => {
    if (!manualFs) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setManualFs(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [manualFs]);

  const toggleFullscreen = useCallback(async () => {
    // Exit whichever mode is active
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        /* ignore */
      }
      setManualFs(false);
      return;
    }
    if (manualFs) {
      setManualFs(false);
      return;
    }
    // Try native fullscreen first, fall back to CSS maximize
    const el = containerRef.current;
    if (el?.requestFullscreen) {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        /* fall through to manual */
      }
    }
    setManualFs(true);
  }, [manualFs]);

  const reloadFrame = useCallback(() => {
    if (iframeRef.current) {
      // Reassigning src forces a reload (contentWindow.reload() is blocked cross-origin)
      // eslint-disable-next-line no-self-assign
      iframeRef.current.src = TEACHER_URL;
    }
  }, []);

  const toolbarBtn =
    "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border border-slate-800 text-slate-300 bg-[#0b1324] hover:bg-[#101b33] hover:text-white";

  return (
    <div
      ref={containerRef}
      className={`bg-[#0b1324] border border-slate-800 shadow-xl overflow-hidden flex flex-col ${
        expanded
          ? "fixed inset-0 z-[70] h-screen w-screen rounded-none border-0"
          : "rounded-2xl"
      }`}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-800 bg-[#070d18] shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <GraduationCap className="w-4 h-4 text-red-500" />
          Teacher Dashboard Overview
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={reloadFrame} className={toolbarBtn} title="Reload the embedded dashboard">
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reload</span>
          </button>
          <a
            href={TEACHER_DIRECT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={toolbarBtn}
            title="Open the app in a new tab (separate sign-in)"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Open in new tab</span>
          </a>
          <button
            onClick={toggleFullscreen}
            className={toolbarBtn}
            title={expanded ? "Exit full screen (Esc)" : "Full screen"}
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{expanded ? "Exit" : "Full screen"}</span>
          </button>
        </div>
      </div>

      {/* Embedded app */}
      <iframe
        ref={iframeRef}
        src={TEACHER_URL}
        name="teacher-dashboard"
        title="Teacher Dashboard Overview"
        className={`w-full border-0 bg-white ${
          expanded ? "flex-1" : "h-[calc(100vh-200px)] min-h-[560px]"
        }`}
        allow="clipboard-read; clipboard-write; fullscreen"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
};
