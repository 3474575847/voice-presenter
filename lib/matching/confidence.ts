import { MATCH_CONFIG } from "../config";
import { MatcherResult, RecognitionStatus } from "../presentation/presentationTypes";

export type ConfidenceLevel = "high" | "possible" | "low";

export function getConfidenceLevel(score: number): ConfidenceLevel {
  if (score >= MATCH_CONFIG.highConfidenceThreshold) return "high";
  if (score >= MATCH_CONFIG.possibleMatchThreshold) return "possible";
  return "low";
}

export interface StabilityState {
  candidateSlide: number | null;
  stableTicks: number;
  lastScore: number;
}

export function createStabilityState(): StabilityState {
  return { candidateSlide: null, stableTicks: 0, lastScore: 0 };
}

export interface AdvanceDecision {
  shouldAdvance: boolean;
  nextStatus: RecognitionStatus;
  reason: string;
}

export function evaluateAdvance(
  result: MatcherResult | null,
  stability: StabilityState,
  currentSlide: number,
  lastAdvanceAt: number,
  now: number
): { decision: AdvanceDecision; stability: StabilityState } {
  if (!result) {
    return {
      decision: {
        shouldAdvance: false,
        nextStatus: "listening",
        reason: "no-match",
      },
      stability: createStabilityState(),
    };
  }

  const level = getConfidenceLevel(result.score);
  const elapsed = now - lastAdvanceAt;

  if (elapsed < MATCH_CONFIG.minSlideAdvanceIntervalMs) {
    return {
      decision: {
        shouldAdvance: false,
        nextStatus: level === "low" ? "off-script" : "matching",
        reason: "advance-cooldown",
      },
      stability,
    };
  }

  if (level === "low") {
    return {
      decision: {
        shouldAdvance: false,
        nextStatus: "off-script",
        reason: "low-confidence",
      },
      stability: createStabilityState(),
    };
  }

  let nextStability = { ...stability };

  if (nextStability.candidateSlide === result.slideIndex) {
    nextStability.stableTicks += 1;
    nextStability.lastScore = result.score;
  } else {
    nextStability = {
      candidateSlide: result.slideIndex,
      stableTicks: 1,
      lastScore: result.score,
    };
  }

  const hasStrongAnchor =
    result.anchorScore >= MATCH_CONFIG.strongAnchorThreshold;
  const isSequential =
    result.slideIndex === currentSlide + 1 ||
    result.slideIndex === currentSlide;
  const isStable =
    nextStability.stableTicks >= MATCH_CONFIG.stabilityTicksRequired;

  if (level === "high" && (hasStrongAnchor || isSequential || isStable)) {
    if (result.slideIndex <= currentSlide) {
      return {
        decision: {
          shouldAdvance: false,
          nextStatus: "confident",
          reason: "already-at-or-past-slide",
        },
        stability: nextStability,
      };
    }

    return {
      decision: {
        shouldAdvance: true,
        nextStatus: "listening",
        reason: hasStrongAnchor
          ? "strong-anchor"
          : isSequential
            ? "sequential"
            : "stable-high-confidence",
      },
      stability: createStabilityState(),
    };
  }

  return {
    decision: {
      shouldAdvance: false,
      nextStatus: level === "possible" ? "matching" : "off-script",
      reason: level === "possible" ? "possible-not-stable" : "insufficient-confidence",
    },
    stability: nextStability,
  };
}
