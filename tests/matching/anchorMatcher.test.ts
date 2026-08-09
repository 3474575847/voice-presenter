import { describe, expect, it } from "vitest";
import { anchorMatchScore } from "@/lib/matching/anchorMatcher";

describe("anchorMatchScore", () => {
  const anchors = ["supply chain crisis", "shipping delays", "inventory shortage"];

  it("matches exact anchor phrases", () => {
    const result = anchorMatchScore(
      "we faced a supply chain crisis last year",
      anchors
    );
    expect(result.matchedAnchors).toContain("supply chain crisis");
    expect(result.score).toBeGreaterThan(0.3);
  });

  it("matches multiple anchors with higher score", () => {
    const result = anchorMatchScore(
      "shipping delays caused inventory shortage across regions",
      anchors
    );
    expect(result.matchedAnchors.length).toBeGreaterThanOrEqual(2);
    expect(result.score).toBeGreaterThan(0.5);
  });

  it("returns zero when no anchors match", () => {
    const result = anchorMatchScore("totally unrelated discussion", anchors);
    expect(result.score).toBe(0);
    expect(result.matchedAnchors).toHaveLength(0);
  });
});
