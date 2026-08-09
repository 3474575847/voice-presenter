import { describe, expect, it } from "vitest";
import { transitionStatus } from "@/lib/matching/stateMachine";

describe("recognition state machine", () => {
  it("transitions listening to matching", () => {
    expect(transitionStatus("listening", { type: "MATCHING" })).toBe(
      "matching"
    );
  });

  it("transitions matching to confident", () => {
    expect(transitionStatus("matching", { type: "CONFIDENT" })).toBe(
      "confident"
    );
  });

  it("transitions matching to off-script", () => {
    expect(transitionStatus("matching", { type: "OFF_SCRIPT" })).toBe(
      "off-script"
    );
  });

  it("returns to listening after advance", () => {
    expect(transitionStatus("confident", { type: "ADVANCED" })).toBe(
      "listening"
    );
  });

  it("allows off-script back to matching", () => {
    expect(transitionStatus("off-script", { type: "MATCHING" })).toBe(
      "matching"
    );
  });
});
