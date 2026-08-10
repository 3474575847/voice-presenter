"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { PresentationController } from "@/hooks/usePresentationController";
import { HUDHeader } from "./HUDHeader";
import { NextSlidePreview } from "./NextSlidePreview";
import { PresenterControls } from "./PresenterControls";
import {
  DebugPanel,
  OffScriptBanner,
  SlideStatus,
} from "./SlideStatus";
import { TranscriptPanel } from "./TranscriptPanel";

interface PresenterHUDProps {
  controller: PresentationController;
}

const MIN_WIDTH = 300;
const MAX_WIDTH = 520;
const MIN_HEIGHT = 280;
const MAX_HEIGHT = 860;

export function PresenterHUD({ controller }: PresenterHUDProps) {
  const {
    state,
    currentSlideData,
    nextSlideData,
    speech,
    showTranscript,
    setShowTranscript,
    compactMode,
    setCompactMode,
    debugOpen,
    goNext,
    goPrevious,
    togglePause,
    restartRecognition,
    startListening,
  } = controller;

  const [collapsed, setCollapsed] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [size, setSize] = useState({ width: 360, height: 640 });
  const [resizing, setResizing] = useState(false);
  const [contentProtection, setContentProtection] = useState<boolean | null>(
    null
  );

  useEffect(() => {
    async function loadElectronInfo() {
      if (!window.electronAPI) return;
      setContentProtection(window.electronAPI.contentProtectionEnabled ?? null);
      try {
        const info = await window.electronAPI.getInfo();
        setContentProtection(info.contentProtectionSupported);
      } catch {
        setContentProtection(window.electronAPI.contentProtectionEnabled ?? null);
      }
    }
    void loadElectronInfo();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      switch (event.key) {
        case "ArrowRight":
        case " ":
          event.preventDefault();
          goNext();
          break;
        case "ArrowLeft":
          event.preventDefault();
          goPrevious();
          break;
        case "p":
        case "P":
          event.preventDefault();
          togglePause();
          break;
        case "r":
        case "R":
          event.preventDefault();
          restartRecognition();
          break;
        case "h":
        case "H":
          event.preventDefault();
          setCompactMode((v) => !v);
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrevious, restartRecognition, setCompactMode, togglePause]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!(event.target as HTMLElement).closest(".hud-drag-handle")) return;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      setDragOffset((prev) => ({
        x: prev.x + event.movementX,
        y: prev.y + event.movementY,
      }));
      return;
    }

    if (resizing) {
      setSize((prev) => ({
        width: Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, prev.width + event.movementX)),
        height: Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, prev.height + event.movementY)),
      }));
    }
  };

  const onPointerUp = () => {
    setDragging(false);
    setResizing(false);
  };

  const matcher = state.lastMatcherResult;

  return (
    <motion.div
      className="fixed left-4 top-4 z-[9999] select-none"
      style={{
        transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)`,
        width: size.width,
      }}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <div
        className={`relative overflow-hidden rounded-2xl border border-hud-border bg-hud-bg shadow-2xl backdrop-blur-hud ${
          compactMode ? "max-h-[220px]" : ""
        }`}
        style={{ minHeight: compactMode ? undefined : size.height }}
        onPointerDown={onPointerDown}
      >
        <HUDHeader
          isListening={state.isListening}
          status={state.status}
          onCollapse={() => setCollapsed((v) => !v)}
          contentProtection={contentProtection}
        />

        {!collapsed ? (
          <div className="space-y-3 overflow-y-auto p-3" style={{ maxHeight: size.height - 48 }}>
            {!speech.isSupported ? (
              <p className="text-sm text-hud-warning">
                Live speech recognition is not supported in this environment.
              </p>
            ) : null}

            {speech.isModelLoading ? (
              <div className="rounded-lg border border-hud-accent/30 bg-hud-accent/10 p-3 text-sm flex items-center gap-2 text-white/90">
                <div className="h-3 w-3 animate-spin rounded-full border border-hud-accent border-t-transparent" />
                <p>Loading offline speech model...</p>
              </div>
            ) : null}

            {speech.error ? (
              <div className="rounded-lg border border-hud-danger/40 bg-hud-danger/10 p-3 text-sm">
                <p className="text-hud-danger">{speech.error.message}</p>
                <button
                  type="button"
                  className="mt-2 rounded-md bg-white/10 px-2 py-1 text-xs text-white"
                  onClick={startListening}
                >
                  Retry microphone
                </button>
              </div>
            ) : null}

            <SlideStatus
              label="Current slide"
              slide={currentSlideData}
              confidence={state.confidence}
              status={state.status}
            />

            <OffScriptBanner visible={state.status === "off-script"} />

            {!compactMode ? (
              <>
                <TranscriptPanel
                  transcript={state.transcript}
                  interimTranscript={state.interimTranscript}
                  visible={showTranscript}
                />

                <div className="rounded-lg border border-hud-border bg-black/20 px-3 py-2">
                  <p className="mb-1 text-[10px] uppercase tracking-wider text-white/40">
                    Next slide
                  </p>
                  {nextSlideData ? (
                    <>
                      <p className="text-xs text-white/50">
                        Slide {nextSlideData.index + 1}
                      </p>
                      <p className="text-sm font-medium text-white">
                        {nextSlideData.title}
                      </p>
                      <NextSlidePreview slide={nextSlideData} />
                    </>
                  ) : (
                    <p className="text-sm text-white/40">End of presentation</p>
                  )}
                </div>
              </>
            ) : null}

            <PresenterControls
              onPrevious={goPrevious}
              onNext={goNext}
              onTogglePause={togglePause}
              onRestart={restartRecognition}
              onToggleTranscript={() => setShowTranscript((v) => !v)}
              onToggleCompact={() => setCompactMode((v) => !v)}
              isListening={state.isListening}
              showTranscript={showTranscript}
              compactMode={compactMode}
              canStart={speech.isSupported && !state.isListening && !speech.error}
              onStart={startListening}
            />

            <DebugPanel
              open={debugOpen}
              data={{
                transcript: state.transcript,
                interimTranscript: state.interimTranscript,
                candidateSlide: state.candidateSlide,
                fuzzyScore: matcher?.fuzzyScore ?? 0,
                anchorScore: matcher?.anchorScore ?? 0,
                sequenceScore: matcher?.sequenceScore ?? 0,
                finalScore: matcher?.score ?? 0,
                matchedAnchors: matcher?.matchedAnchors ?? [],
                status: state.status,
                lastAdvanceAt: state.lastAdvanceAt,
              }}
            />
          </div>
        ) : null}

        <div
          className="absolute bottom-0 right-0 h-4 w-4 cursor-se-resize"
          onPointerDown={(event) => {
            event.stopPropagation();
            setResizing(true);
            (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
          }}
          aria-label="Resize HUD"
          role="separator"
        />
      </div>
    </motion.div>
  );
}
