import { describe, expect, it } from "vitest";
import { TranscriptBuffer } from "@/lib/speech/transcriptBuffer";

describe("TranscriptBuffer", () => {
  it("retains recent final segments within window", () => {
    const buffer = new TranscriptBuffer(30);
    buffer.addFinal("welcome everyone", 1000);
    buffer.addFinal("today we discuss supply chains", 5000);
    const state = buffer.getState(6000);
    expect(state.finalText).toContain("welcome everyone");
    expect(state.finalText).toContain("supply chains");
  });

  it("drops segments outside rolling window", () => {
    const buffer = new TranscriptBuffer(10);
    buffer.addFinal("old speech", 1000);
    buffer.addFinal("recent speech", 20000);
    const state = buffer.getState(20000);
    expect(state.finalText).not.toContain("old speech");
    expect(state.finalText).toContain("recent speech");
  });

  it("keeps interim separate from final text", () => {
    const buffer = new TranscriptBuffer(30);
    buffer.addFinal("hello", 1000);
    buffer.setInterim("world", 1100);
    const state = buffer.getState(1100);
    expect(state.finalText).toBe("hello");
    expect(state.interimText).toBe("world");
  });
});
