import { describe, expect, it } from "vitest";
import { isPresentationMessage } from "@/lib/sync/messageTypes";

describe("presentation sync messages", () => {
  it("validates known message shapes", () => {
    expect(
      isPresentationMessage({
        type: "SLIDE_CHANGE",
        slideIndex: 1,
        source: "presenter",
        timestamp: Date.now(),
      })
    ).toBe(true);
  });

  it("rejects invalid payloads", () => {
    expect(isPresentationMessage(null)).toBe(false);
    expect(isPresentationMessage({ foo: "bar" })).toBe(false);
  });
});
