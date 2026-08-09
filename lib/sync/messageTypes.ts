import { RecognitionStatus } from "../presentation/presentationTypes";

export type SyncSource = "presenter" | "audience";

export type PresentationMessage =
  | {
      type: "SLIDE_CHANGE";
      slideIndex: number;
      source: SyncSource;
      timestamp: number;
    }
  | {
      type: "TRANSCRIPT_UPDATE";
      transcript: string;
      interimTranscript: string;
      source: SyncSource;
    }
  | {
      type: "CONFIDENCE_UPDATE";
      confidence: number;
      candidateSlide: number | null;
      source: SyncSource;
    }
  | {
      type: "STATUS_UPDATE";
      status: RecognitionStatus;
      source: SyncSource;
    }
  | { type: "PAUSE"; source: SyncSource }
  | { type: "RESUME"; source: SyncSource }
  | { type: "PRESENTATION_LOADED"; presentationId: string; source: SyncSource }
  | { type: "REQUEST_STATE"; source: SyncSource }
  | {
      type: "STATE_SNAPSHOT";
      slideIndex: number;
      status: RecognitionStatus;
      source: SyncSource;
    };

export function isPresentationMessage(value: unknown): value is PresentationMessage {
  if (!value || typeof value !== "object") return false;
  const msg = value as { type?: string };
  return typeof msg.type === "string";
}
