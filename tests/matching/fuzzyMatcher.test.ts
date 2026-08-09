import { describe, expect, it } from "vitest";
import { fuzzyMatchScore } from "@/lib/matching/fuzzyMatcher";

describe("fuzzyMatchScore", () => {
  const script =
    "Over the past three years organizations faced unprecedented supply chain crisis conditions";

  it("scores highly similar speech highly", () => {
    const score = fuzzyMatchScore(
      "organizations faced unprecedented supply chain crisis conditions over three years",
      script
    );
    expect(score).toBeGreaterThan(0.4);
  });

  it("scores partially similar speech moderately", () => {
    const score = fuzzyMatchScore("supply chain issues happened recently", script);
    expect(score).toBeGreaterThan(0.1);
    expect(score).toBeLessThan(0.7);
  });

  it("scores unrelated speech low", () => {
    const score = fuzzyMatchScore("the weather is sunny today", script);
    expect(score).toBeLessThan(0.2);
  });
});
