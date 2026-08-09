"use client";

interface TranscriptPanelProps {
  transcript: string;
  interimTranscript: string;
  visible: boolean;
}

export function TranscriptPanel({
  transcript,
  interimTranscript,
  visible,
}: TranscriptPanelProps) {
  if (!visible) return null;

  return (
    <div className="rounded-lg border border-hud-border bg-black/20 px-3 py-2">
      <p className="mb-1 text-[10px] uppercase tracking-wider text-white/40">
        Transcript
      </p>
      <p className="max-h-24 overflow-y-auto text-sm leading-relaxed text-white/90">
        {transcript || "Waiting for speech..."}
        {interimTranscript ? (
          <span className="text-white/45 italic"> {interimTranscript}</span>
        ) : null}
      </p>
    </div>
  );
}
