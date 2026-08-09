"use client";

import { motion } from "framer-motion";
import { statusLabel } from "@/lib/matching/stateMachine";
import { RecognitionStatus } from "@/lib/presentation/presentationTypes";
import { formatPercent } from "@/lib/utils/text";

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
    <div className="flex items-center gap-2 text-sm" role="status">
      <motion.span
        animate={{ scale: status === "listening" ? [1, 1.15, 1] : 1 }}
        transition={{
          repeat: status === "listening" ? Infinity : 0,
          duration: 1.2,
        }}
        className={`inline-block h-2 w-2 rounded-full ${
          status === "off-script" || status === "error"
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
      <span className={`font-mono ${colorClass}`}>
        {formatPercent(confidence)}
      </span>
    </div>
  );
}
