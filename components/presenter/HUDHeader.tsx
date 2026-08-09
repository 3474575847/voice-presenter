"use client";

import { Mic, MicOff, Minimize2, Radio, X } from "lucide-react";
import { statusLabel } from "@/lib/matching/stateMachine";
import { RecognitionStatus } from "@/lib/presentation/presentationTypes";

interface HUDHeaderProps {
  isListening: boolean;
  status: RecognitionStatus;
  onCollapse: () => void;
  contentProtection?: boolean | null;
}

export function HUDHeader({
  isListening,
  status,
  onCollapse,
  contentProtection,
}: HUDHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-hud-border px-3 py-2 hud-drag-handle">
      <div className="flex items-center gap-2">
        <Radio className="h-4 w-4 text-hud-accent" aria-hidden />
        <span className="text-sm font-medium text-white">Voice Presenter</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs text-white/70">
          {isListening ? (
            <Mic className="h-3.5 w-3.5 text-hud-success" aria-hidden />
          ) : (
            <MicOff className="h-3.5 w-3.5 text-white/40" aria-hidden />
          )}
          <span>{statusLabel(status)}</span>
        </div>
        {contentProtection !== null && contentProtection !== undefined && (
          <span
            className="text-[10px] text-white/40"
            title="OS capture protection requested where supported"
          >
            {contentProtection ? "Capture protected" : "Capture protection unavailable"}
          </span>
        )}
        <button
          type="button"
          onClick={onCollapse}
          className="rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white"
          aria-label="Collapse HUD"
        >
          <Minimize2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => window.close()}
          className="rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white"
          aria-label="Close window"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
