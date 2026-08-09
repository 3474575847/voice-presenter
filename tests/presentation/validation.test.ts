import { describe, expect, it } from "vitest";
import { validatePresentation } from "@/lib/presentation/presentationTypes";
import { samplePresentation } from "@/lib/presentation/samplePresentation";

describe("presentation validation", () => {
  it("accepts the sample presentation", () => {
    const parsed = validatePresentation(samplePresentation);
    expect(parsed.slides.length).toBeGreaterThanOrEqual(8);
  });

  it("rejects malformed presentation JSON", () => {
    expect(() =>
      validatePresentation({ id: "bad", title: "Bad", slides: [] })
    ).toThrow();
  });
});
