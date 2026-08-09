import { RecognitionStatus } from "../presentation/presentationTypes";

export type StateMachineEvent =
  | { type: "START" }
  | { type: "STOP" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "ERROR" }
  | { type: "RECOVER" }
  | { type: "MATCHING" }
  | { type: "CONFIDENT" }
  | { type: "OFF_SCRIPT" }
  | { type: "ADVANCED" };

const TRANSITIONS: Record<RecognitionStatus, Partial<Record<StateMachineEvent["type"], RecognitionStatus>>> = {
  idle: {
    START: "listening",
    ERROR: "error",
  },
  listening: {
    MATCHING: "matching",
    CONFIDENT: "confident",
    OFF_SCRIPT: "off-script",
    PAUSE: "paused",
    STOP: "idle",
    ERROR: "error",
  },
  matching: {
    CONFIDENT: "confident",
    OFF_SCRIPT: "off-script",
    MATCHING: "matching",
    PAUSE: "paused",
    STOP: "idle",
    ERROR: "error",
  },
  confident: {
    ADVANCED: "listening",
    MATCHING: "matching",
    PAUSE: "paused",
    STOP: "idle",
    ERROR: "error",
  },
  "off-script": {
    MATCHING: "matching",
    PAUSE: "paused",
    STOP: "idle",
    ERROR: "error",
    RECOVER: "listening",
  },
  paused: {
    RESUME: "listening",
    STOP: "idle",
    ERROR: "error",
  },
  error: {
    RECOVER: "idle",
    START: "listening",
  },
};

export function transitionStatus(
  current: RecognitionStatus,
  event: StateMachineEvent
): RecognitionStatus {
  const next = TRANSITIONS[current]?.[event.type];
  return next ?? current;
}

export function statusLabel(status: RecognitionStatus): string {
  switch (status) {
    case "idle":
      return "IDLE";
    case "listening":
      return "LISTENING";
    case "matching":
      return "MATCHING";
    case "confident":
      return "CONFIDENT";
    case "off-script":
      return "OFF SCRIPT";
    case "paused":
      return "PAUSED";
    case "error":
      return "MICROPHONE ERROR";
  }
}
