import { describe, expect, it } from "vitest";
import { normalizeTranscript, tokenize } from "@/lib/speech/normalizeTranscript";

describe("normalizeTranscript", () => {
  it("lowercases and normalizes whitespace", () => {
    expect(normalizeTranscript("  Hello   WORLD  ")).toBe("hello world");
  });

  it("removes punctuation safely", () => {
    expect(normalizeTranscript("Hello, world!")).toBe("hello world");
  });

  it("preserves apostrophes in contractions", () => {
    expect(normalizeTranscript("we're ready")).toBe("we're ready");
  });

  it("removes common filler words lightly", () => {
    expect(normalizeTranscript("um welcome to the session")).toBe(
      "welcome to the session"
    );
  });

  it("tokenizes normalized text", () => {
    expect(tokenize("Supply Chain Crisis")).toEqual([
      "supply",
      "chain",
      "crisis",
    ]);
  });
});
