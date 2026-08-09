"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutGrid,
  Pause,
  Play,
  RefreshCw,
} from "lucide-react";

interface PresenterControlsProps {
  onPrevious: () => void;
  onNext: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onToggleTranscript: () => void;
  onToggleCompact: () => void;
  isListening: boolean;
  showTranscript: boolean;
  compactMode: boolean;
  canStart: boolean;
  onStart: () => void;
}

export function PresenterControls({
  onPrevious,
  onNext,
  onTogglePause,
  onRestart,
  onToggleTranscript,
  onToggleCompact,
  isListening,
  showTranscript,
  compactMode,
  canStart,
  onStart,
}: PresenterControlsProps) {
  const buttonClass =
    "flex items-center justify-center gap-1 rounded-md border border-hud-border bg-white/5 px-2 py-1.5 text-xs text-white/80 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-hud-accent/50";

  return (
    <div className="flex flex-wrap gap-2">
      {canStart && !isListening ? (
        <button type="button" className={buttonClass} onClick={onStart}>
          <Play className="h-3.5 w-3.5" />
          Start mic
        </button>
      ) : null}
      <button type="button" className={buttonClass} onClick={onPrevious} aria-label="Previous slide">
        <ChevronLeft className="h-3.5 w-3.5" />
        Prev
      </button>
      <button type="button" className={buttonClass} onClick={onNext} aria-label="Next slide">
        Next
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
      <button type="button" className={buttonClass} onClick={onTogglePause} aria-label="Pause or resume listening">
        {isListening ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5" />
        )}
        {isListening ? "Pause" : "Resume"}
      </button>
      <button type="button" className={buttonClass} onClick={onRestart} aria-label="Restart recognition">
        <RefreshCw className="h-3.5 w-3.5" />
        Restart
      </button>
      <button type="button" className={buttonClass} onClick={onToggleTranscript} aria-label="Toggle transcript">
        {showTranscript ? (
          <EyeOff className="h-3.5 w-3.5" />
        ) : (
          <Eye className="h-3.5 w-3.5" />
        )}
        Transcript
      </button>
      <button type="button" className={buttonClass} onClick={onToggleCompact} aria-label="Toggle compact HUD">
        <LayoutGrid className="h-3.5 w-3.5" />
        {compactMode ? "Expand" : "Compact"}
      </button>
    </div>
  );
}
