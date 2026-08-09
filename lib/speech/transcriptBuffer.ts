export interface TranscriptSegment {
  text: string;
  timestamp: number;
  isFinal: boolean;
}

export interface TranscriptBufferState {
  finalText: string;
  interimText: string;
  segments: TranscriptSegment[];
}

export class TranscriptBuffer {
  private segments: TranscriptSegment[] = [];
  private readonly windowMs: number;

  constructor(windowSeconds: number) {
    this.windowMs = windowSeconds * 1000;
  }

  addFinal(text: string, timestamp = Date.now()): void {
    const trimmed = text.trim();
    if (!trimmed) return;
    this.segments.push({ text: trimmed, timestamp, isFinal: true });
    this.prune(timestamp);
  }

  setInterim(text: string, timestamp = Date.now()): void {
    this.prune(timestamp);
    const existingIndex = this.segments.findIndex((s) => !s.isFinal);
    const segment: TranscriptSegment = {
      text: text.trim(),
      timestamp,
      isFinal: false,
    };
    if (existingIndex >= 0) {
      this.segments[existingIndex] = segment;
    } else {
      this.segments.push(segment);
    }
  }

  clearInterim(): void {
    this.segments = this.segments.filter((s) => s.isFinal);
  }

  getState(now = Date.now()): TranscriptBufferState {
    this.prune(now);
    const finals = this.segments.filter((s) => s.isFinal);
    const interim = this.segments.find((s) => !s.isFinal);
    return {
      finalText: finals.map((s) => s.text).join(" "),
      interimText: interim?.text ?? "",
      segments: [...this.segments],
    };
  }

  getRecentFinalText(now = Date.now()): string {
    return this.getState(now).finalText;
  }

  reset(): void {
    this.segments = [];
  }

  private prune(now: number): void {
    const cutoff = now - this.windowMs;
    this.segments = this.segments.filter((s) => s.timestamp >= cutoff);
  }
}
