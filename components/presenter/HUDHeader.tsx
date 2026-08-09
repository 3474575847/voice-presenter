"use client";

import { motion } from "framer-motion";
import { Mic, MicOff, Minimize2, Radio, X } from "lucide-react";
import { statusLabel } from "@/lib/matching/stateMachine";
import { RecognitionStatus } from "@/lib/presentation/presentationTypes";
import { formatPercent } from "@/lib/utils/text";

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
    <div className="flex items-center justify-between border-b border-hud-border px-3 py-2">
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
          <span className="text-[10px] text-white/40" title="OS capture protection requested">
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

interface ConfidenceIndicatorProps {
  confidence: number;
  status: RecognitionStatus;
}

export function ConfidenceIndicator({
  confidence,
  status,
}: ConfidenceIndicatorProps) {
  const level =
    confidence >= 0.85 ? "high" : confidence >= 0.65 ? "medium" : "low";

  const colorClass =
    level === "high"
      ? "text-hud-success"
      : level === "medium"
        ? "text-hud-warning"
        : "text-white/50";

  return (
    <div className="flex items-center gap-2 text-sm">
      <motion.span
        animate={{ scale: status === "listening" ? [1, 1.15, 1] : 1 }}
        transition={{ repeat: status === "listening" ? Infinity : 0, duration: 1.2 }}
        className={`inline-block h-2 w-2 rounded-full ${
          status === "off-script"
            ? "bg-hud-danger"
            : status === "error"
              ? "bg-hud-danger"
              : level === "high"
                ? "bg-hud-success"
                : level === "medium"
                  ? "bg-hud-warning"
                  : "bg-white/40"
        }`}
        aria-hidden
      />
      <span className="text-white/70">{statusLabel(status)}</span>
      <span className={`font-mono ${colorClass}`}>{formatPercent(confidence)}</span>
    </div>
  );
}
