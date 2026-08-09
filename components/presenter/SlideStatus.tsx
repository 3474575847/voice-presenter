"use client";

import { PresentationSlide } from "@/lib/presentation/presentationTypes";
import { formatPercent } from "@/lib/utils/text";
import { ConfidenceIndicator } from "./HUDHeader";

interface SlideStatusProps {
  label: string;
  slide: PresentationSlide | null;
  confidence?: number;
  status?: Parameters<typeof ConfidenceIndicator>[0]["status"];
}

export function SlideStatus({
  label,
  slide,
  confidence,
  status,
}: SlideStatusProps) {
  return (
    <div className="rounded-lg border border-hud-border bg-black/20 px-3 py-2">
      <p className="mb-1 text-[10px] uppercase tracking-wider text-white/40">
        {label}
      </p>
      {slide ? (
        <>
          <p className="text-xs text-white/50">Slide {slide.index + 1}</p>
          <p className="text-sm font-medium text-white">{slide.title}</p>
          {confidence !== undefined && status ? (
            <div className="mt-2">
              <ConfidenceIndicator confidence={confidence} status={status} />
            </div>
          ) : null}
        </>
      ) : (
        <p className="text-sm text-white/40">End of presentation</p>
      )}
    </div>
  );
}

interface NextSlidePreviewProps {
  slide: PresentationSlide | null;
}

export function NextSlidePreview({ slide }: NextSlidePreviewProps) {
  if (!slide) return null;
  return (
    <p className="mt-1 line-clamp-2 text-xs text-white/50">{slide.script}</p>
  );
}

interface OffScriptBannerProps {
  visible: boolean;
}

export function OffScriptBanner({ visible }: OffScriptBannerProps) {
  if (!visible) return null;
  return (
    <div
      className="rounded-lg border border-hud-danger/40 bg-hud-danger/10 px-3 py-2 text-sm text-hud-danger"
      role="status"
    >
      <p className="font-medium">OFF SCRIPT</p>
      <p className="text-xs text-white/70">
        No confident slide match. Listening...
      </p>
    </div>
  );
}

interface DebugPanelProps {
  open: boolean;
  data: {
    transcript: string;
    interimTranscript: string;
    candidateSlide: number | null;
    fuzzyScore: number;
    anchorScore: number;
    sequenceScore: number;
    finalScore: number;
    matchedAnchors: string[];
    status: string;
    lastAdvanceAt: number;
  };
}

export function DebugPanel({ open, data }: DebugPanelProps) {
  if (!open) return null;

  return (
    <div className="rounded-lg border border-indigo-500/30 bg-indigo-950/40 p-2 font-mono text-[10px] text-white/70">
      <p>raw: {data.transcript}</p>
      <p>interim: {data.interimTranscript}</p>
      <p>candidate: {data.candidateSlide ?? "none"}</p>
      <p>
        fuzzy {formatPercent(data.fuzzyScore)} | anchor{" "}
        {formatPercent(data.anchorScore)} | seq{" "}
        {formatPercent(data.sequenceScore)} | total{" "}
        {formatPercent(data.finalScore)}
      </p>
      <p>anchors: {data.matchedAnchors.join(", ") || "none"}</p>
      <p>status: {data.status}</p>
      <p>lastAdvance: {data.lastAdvanceAt || "never"}</p>
    </div>
  );
}
