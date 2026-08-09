import { describe, expect, it } from "vitest";
import { evaluateAdvance, getConfidenceLevel } from "@/lib/matching/confidence";
import { createStabilityState } from "@/lib/matching/confidence";
import { scoreSlide } from "@/lib/matching/slideScorer";
import { samplePresentation } from "@/lib/presentation/samplePresentation";

describe("slide scoring and confidence", () => {
  const slides = samplePresentation.slides;

  it("prefers current and next slides via sequence bonus", () => {
    const transcript =
      "organizations faced supply chain crisis shipping delays inventory shortage";
    const current = scoreSlide(transcript, slides[1], 1, slides.length);
    const distant = scoreSlide(transcript, slides[1], 0, slides.length);
    expect(current.sequenceScore).toBeGreaterThan(distant.sequenceScore);
  });

  it("classifies confidence thresholds", () => {
    expect(getConfidenceLevel(0.9)).toBe("high");
    expect(getConfidenceLevel(0.7)).toBe("possible");
    expect(getConfidenceLevel(0.4)).toBe("low");
  });

  it("does not advance on low confidence", () => {
    const result = scoreSlide("random unrelated speech", slides[2], 1, slides.length);
    const { decision } = evaluateAdvance(
      result,
      createStabilityState(),
      1,
      0,
      Date.now()
    );
    expect(decision.shouldAdvance).toBe(false);
    expect(decision.nextStatus).toBe("off-script");
  });

  it("advances on stable high confidence sequential match", () => {
    const transcript = slides[2].script;
    const result = scoreSlide(transcript, slides[2], 1, slides.length);

    expect(result.score).toBeGreaterThanOrEqual(0.85);

    let stability = createStabilityState();
    const first = evaluateAdvance(result, stability, 1, 0, Date.now());
    stability = first.stability;
    const second = evaluateAdvance(result, stability, 1, 0, Date.now());

    expect(result.slideIndex).toBe(2);
    expect(second.decision.shouldAdvance || first.decision.shouldAdvance).toBe(
      true
    );
  });
});
