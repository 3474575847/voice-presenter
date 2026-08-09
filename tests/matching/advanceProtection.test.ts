import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { evaluateAdvance, createStabilityState } from "@/lib/matching/confidence";
import { MatcherResult } from "@/lib/presentation/presentationTypes";
import { MATCH_CONFIG } from "@/lib/config";

describe("advance protection", () => {
  const strongResult: MatcherResult = {
    slideIndex: 2,
    score: 0.92,
    fuzzyScore: 0.9,
    anchorScore: 0.95,
    sequenceScore: 0.85,
    matchedAnchors: ["2024 figures"],
  };

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("blocks rapid repeated advances within cooldown", () => {
    const now = Date.now();
    const first = evaluateAdvance(
      strongResult,
      createStabilityState(),
      1,
      0,
      now
    );

    expect(first.decision.shouldAdvance).toBe(true);

    const second = evaluateAdvance(
      strongResult,
      createStabilityState(),
      2,
      now,
      now + 500
    );

    expect(second.decision.shouldAdvance).toBe(false);
    expect(second.decision.reason).toBe("advance-cooldown");
  });

  it("allows advance after cooldown interval", () => {
    const now = Date.now();
    const later = now + MATCH_CONFIG.minSlideAdvanceIntervalMs + 100;
    const decision = evaluateAdvance(
      strongResult,
      createStabilityState(),
      1,
      now,
      later
    );

    expect(decision.decision.shouldAdvance).toBe(true);
  });
});
