"use client";

import { useCallback, useState } from "react";
import {
  PresentationState,
  RecognitionStatus,
} from "@/lib/presentation/presentationTypes";

const createInitialState = (): PresentationState => ({
  currentSlide: 0,
  transcript: "",
  interimTranscript: "",
  confidence: 0,
  status: "idle",
  isListening: false,
  candidateSlide: null,
  lastAdvanceAt: 0,
  lastMatcherResult: null,
});

export function usePresenterState() {
  const [state, setState] = useState<PresentationState>(createInitialState);
  const [showTranscript, setShowTranscript] = useState(true);
  const [compactMode, setCompactMode] = useState(false);

  const setSlide = useCallback((slideIndex: number) => {
    setState((prev) => ({
      ...prev,
      currentSlide: slideIndex,
      candidateSlide: null,
      lastMatcherResult: null,
      status: prev.isListening ? "listening" : prev.status,
    }));
  }, []);

  const patchState = useCallback(
    (patch: Partial<PresentationState>) => {
      setState((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const setStatus = useCallback((status: RecognitionStatus) => {
    setState((prev) => ({ ...prev, status }));
  }, []);

  const resetTranscriptState = useCallback(() => {
    setState((prev) => ({
      ...prev,
      transcript: "",
      interimTranscript: "",
      status: "listening",
      isListening: true,
    }));
  }, []);

  return {
    state,
    setState,
    showTranscript,
    setShowTranscript,
    compactMode,
    setCompactMode,
    setSlide,
    patchState,
    setStatus,
    resetTranscriptState,
    createInitialState,
  };
}
