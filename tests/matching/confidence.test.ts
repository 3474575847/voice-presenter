import { describe, expect, it } from "vitest";
import {
  createStabilityState,
  evaluateAdvance,
  getConfidenceLevel,
} from "@/lib/matching/confidence";
import { MatcherResult } from "@/lib/presentation/presentationTypes";

function makeResult(overrides: Partial<MatcherResult> = {}): MatcherResult {
  return {
    slideIndex: 1,
    score: 0.9,
    fuzzyScore: 0.85,
    anchorScore: 0.9,
    sequenceScore: 0.8,
    matchedAnchors: ["supply chain"],
    ...overrides,
  };
}

describe("getConfidenceLevel", () => {
  it("classifies high confidence at threshold", () => {
    expect(getConfidenceLevel(0.85)).toBe("high");
    expect(getConfidenceLevel(0.95)).toBe("high");
  });

  it("classifies possible confidence in middle band", () => {
    expect(getConfidenceLevel(0.7)).toBe("possible");
    expect(getConfidenceLevel(0.84)).toBe("possible");
  });

  it("classifies low confidence below threshold", () => {
    expect(getConfidenceLevel(0.64)).toBe("low");
    expect(getConfidenceLevel(0.1)).toBe("low");
  });
});

describe("evaluateAdvance", () => {
  it("does not advance during cooldown", () => {
    const now = 5000;
    const { decision } = evaluateAdvance(
      makeResult(),
      createStabilityState(),
      0,
      now - 1000,
      now
    );
    expect(decision.shouldAdvance).toBe(false);
    expect(decision.reason).toBe("advance-cooldown");
  });

  it("advances on strong anchor with high confidence", () => {
    const now = 10000;
    const { decision } = evaluateAdvance(
      makeResult({ slideIndex: 1, anchorScore: 0.9, score: 0.9 }),
      createStabilityState(),
      0,
      0,
      now
    );
    expect(decision.shouldAdvance).toBe(true);
    expect(decision.reason).toBe("strong-anchor");
  });

  it("does not advance when already at or past matched slide", () => {
    const now = 10000;
    const { decision } = evaluateAdvance(
      makeResult({ slideIndex: 0, score: 0.9 }),
      createStabilityState(),
      0,
      0,
      now
    );
    expect(decision.shouldAdvance).toBe(false);
    expect(decision.reason).toBe("already-at-or-past-slide");
  });

  it("requires stability for high confidence without anchor or sequence", () => {
    const now = 10000;
    const first = evaluateAdvance(
      makeResult({ slideIndex: 5, score: 0.88, anchorScore: 0.2 }),
      createStabilityState(),
      0,
      0,
      now
    );
    expect(first.decision.shouldAdvance).toBe(false);

    const second = evaluateAdvance(
      makeResult({ slideIndex: 5, score: 0.88, anchorScore: 0.2 }),
      first.stability,
      0,
      0,
      now + 100
    );
    expect(second.decision.shouldAdvance).toBe(true);
  });
});
