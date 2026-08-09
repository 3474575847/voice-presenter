import { SYNC_CHANNEL_NAME } from "../config";
import { PresentationMessage } from "./messageTypes";

export type MessageHandler = (message: PresentationMessage) => void;

export type OutgoingPresentationMessage = PresentationMessage extends infer M
  ? M extends PresentationMessage
    ? Omit<M, "source">
    : never
  : never;

export class PresentationSyncChannel {
  private channel: BroadcastChannel | null = null;
  private handlers = new Set<MessageHandler>();
  private readonly source: "presenter" | "audience";
  private lastSentSlide: { index: number; at: number } | null = null;

  constructor(source: "presenter" | "audience") {
    this.source = source;
    if (typeof BroadcastChannel !== "undefined") {
      this.channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      this.channel.onmessage = (event: MessageEvent) => {
        const data = event.data as PresentationMessage;
        if (!data || data.source === this.source) return;
        this.handlers.forEach((handler) => handler(data));
      };
    }
  }

  subscribe(handler: MessageHandler): () => void {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  publish(message: OutgoingPresentationMessage): void {
    if (!this.channel) return;

    const payload = { ...message, source: this.source } as PresentationMessage;

    if (payload.type === "SLIDE_CHANGE") {
      const now = Date.now();
      if (
        this.lastSentSlide &&
        this.lastSentSlide.index === payload.slideIndex &&
        now - this.lastSentSlide.at < 100
      ) {
        return;
      }
      this.lastSentSlide = { index: payload.slideIndex, at: now };
    }

    this.channel.postMessage(payload);
  }

  close(): void {
    this.channel?.close();
    this.handlers.clear();
  }
}

export function createSyncChannel(source: "presenter" | "audience"): PresentationSyncChannel {
  return new PresentationSyncChannel(source);
}
