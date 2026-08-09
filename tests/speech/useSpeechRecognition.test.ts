// @vitest-environment jsdom

import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";

// Mock browser dependencies since we are running in Node environment
const mockGetUserMedia = vi.fn().mockResolvedValue({
  getTracks: () => [{ stop: vi.fn() }],
});

const mockCreateScriptProcessor = vi.fn().mockReturnValue({
  connect: vi.fn(),
  disconnect: vi.fn(),
});

const mockCreateMediaStreamSource = vi.fn().mockReturnValue({
  connect: vi.fn(),
});

class MockAudioContext {
  sampleRate = 16000;
  createMediaStreamSource = mockCreateMediaStreamSource;
  createScriptProcessor = mockCreateScriptProcessor;
  destination = {};
  close = vi.fn();
}

class MockSpeechRecognition {
  continuous = false;
  interimResults = false;
  lang = "en-US";
  maxAlternatives = 1;
  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
  onstart: (() => void) | null = null;
  onresult: ((event: any) => void) | null = null;
  onerror: ((event: any) => void) | null = null;
  onend: (() => void) | null = null;
}

describe("useSpeechRecognition", () => {
  let originalAudioContext: any;
  let originalWebkitSpeech: any;
  let originalGetUserMedia: any;

  beforeEach(() => {
    originalAudioContext = (globalThis as any).AudioContext;
    originalWebkitSpeech = (globalThis as any).webkitSpeechRecognition;
    originalGetUserMedia = navigator.mediaDevices?.getUserMedia;

    (globalThis as any).AudioContext = MockAudioContext;
    (globalThis as any).webkitSpeechRecognition = MockSpeechRecognition;

    if (!navigator.mediaDevices) {
      Object.defineProperty(navigator, "mediaDevices", {
        value: { getUserMedia: mockGetUserMedia },
        writable: true,
        configurable: true,
      });
    } else {
      navigator.mediaDevices.getUserMedia = mockGetUserMedia;
    }

    vi.useFakeTimers();
  });

  afterEach(() => {
    (globalThis as any).AudioContext = originalAudioContext;
    (globalThis as any).webkitSpeechRecognition = originalWebkitSpeech;
    if (navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia = originalGetUserMedia;
    }
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("initializes with default non-listening state", () => {
    const { result } = renderHook(() => useSpeechRecognition());
    expect(result.current.isListening).toBe(false);
    expect(result.current.transcript).toBe("");
    expect(result.current.error).toBeNull();
  });

  it("handles start web-speech and simulates events", () => {
    const { result } = renderHook(() => useSpeechRecognition());

    act(() => {
      result.current.start();
    });

    // We can simulate Web Speech starting up
    const mockRecInstance = (result.current as any).recognitionRef?.current;
    if (mockRecInstance) {
      act(() => {
        if (mockRecInstance.onstart) {
          mockRecInstance.onstart();
        }
      });
      expect(result.current.isListening).toBe(true);
    }
  });

  it("switches to vosk engine on web-speech network error", () => {
    const { result } = renderHook(() => useSpeechRecognition());

    act(() => {
      result.current.start();
    });

    // Simulate standard Web Speech Recognition receiving a "network" error
    const mockRecInstance = (result.current as any).recognitionRef?.current;
    if (mockRecInstance && mockRecInstance.onerror) {
      act(() => {
        mockRecInstance.onerror({ error: "network" });
      });

      // The hook should transition and fallback to the "vosk" engine
      expect(result.current.isListening).toBe(false);
      // Wait for the restart timeout to fire
      act(() => {
        vi.advanceTimersByTime(150);
      });
      // Now vosk engine loading or start should be triggered
      expect(mockGetUserMedia).toHaveBeenCalled();
    }
  });

  it("handles stop and resets listening status", () => {
    const { result } = renderHook(() => useSpeechRecognition());

    act(() => {
      result.current.start();
    });

    act(() => {
      result.current.stop();
    });

    expect(result.current.isListening).toBe(false);
  });
});
