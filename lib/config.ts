export const MATCH_CONFIG = {
  fuzzyWeight: 0.55,
  anchorWeight: 0.3,
  sequenceWeight: 0.15,

  highConfidenceThreshold: 0.85,
  possibleMatchThreshold: 0.65,

  minSlideAdvanceIntervalMs: 2500,
  rollingTranscriptSeconds: 30,

  maxAutomaticJumpDistance: 3,

  /** Consecutive high-confidence ticks required without strong anchor */
  stabilityTicksRequired: 2,

  /** Anchor score that bypasses stability requirement */
  strongAnchorThreshold: 0.85,

  /** Combined score for distant slide jump via anchor */
  distantJumpMinScore: 0.9,
} as const;

export const SPEECH_CONFIG = {
  maxRestartAttempts: 5,
  restartDelayMs: 750,
  transcriptUpdateThrottleMs: 150,
} as const;

export const SYNC_CHANNEL_NAME = "presentation-sync";

export const DEBUG =
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_DEBUG !== "false";
