"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEBUG, MATCH_CONFIG } from "@/lib/config";
import {
  clampSlideIndex,
  getPresentation,
  getSlide,
  getSlideCount,
} from "@/lib/presentation/presentationStore";
import { TranscriptBuffer } from "@/lib/speech/transcriptBuffer";
import { throttle } from "@/lib/utils/timing";
import { OutgoingPresentationMessage } from "@/lib/sync/broadcastChannel";
import { usePresenterState } from "./usePresenterState";
import { usePresentationSync } from "./usePresentationSync";
import { useSlideMatcher } from "./useSlideMatcher";
import { useSpeechRecognition } from "./useSpeechRecognition";

export function usePresentationController(mode: "presenter" | "audience") {
  const {
    state,
    setState,
    showTranscript,
    setShowTranscript,
    compactMode,
    setCompactMode,
    setSlide,
    patchState,
    resetTranscriptState,
  } = usePresenterState();

  const [debugOpen, setDebugOpen] = useState(DEBUG);
  const bufferRef = useRef(
    new TranscriptBuffer(MATCH_CONFIG.rollingTranscriptSeconds)
  );
  const lastFinalLengthRef = useRef(0);
  const currentSlideRef = useRef(state.currentSlide);
  const lastAdvanceAtRef = useRef(state.lastAdvanceAt);
  const statusRef = useRef(state.status);

  currentSlideRef.current = state.currentSlide;
  lastAdvanceAtRef.current = state.lastAdvanceAt;
  statusRef.current = state.status;

  const speech = useSpeechRecognition();
  const presentation = useMemo(() => getPresentation(), []);
  const { evaluateTranscript, resetMatcher } = useSlideMatcher();

  const publishRef = useRef<(message: OutgoingPresentationMessage) => void>(
    () => undefined
  );

  const applySlideChange = useCallback(
    (slideIndex: number, fromRemote = false) => {
      const clamped = clampSlideIndex(slideIndex);
      setSlide(clamped);
      resetMatcher();
      bufferRef.current.clearInterim();

      if (!fromRemote && mode === "presenter") {
        publishRef.current({
          type: "SLIDE_CHANGE",
          slideIndex: clamped,
          timestamp: Date.now(),
        });
      }
    },
    [mode, resetMatcher, setSlide]
  );

  const { publish: syncPublish } = usePresentationSync(mode, (message) => {
    switch (message.type) {
      case "SLIDE_CHANGE":
        applySlideChange(message.slideIndex, true);
        break;
      case "STATUS_UPDATE":
        patchState({ status: message.status });
        break;
      case "REQUEST_STATE":
        if (mode === "presenter") {
          publishRef.current({
            type: "STATE_SNAPSHOT",
            slideIndex: currentSlideRef.current,
            status: statusRef.current,
          });
        }
        break;
      case "STATE_SNAPSHOT":
        applySlideChange(message.slideIndex, true);
        patchState({ status: message.status });
        break;
      default:
        break;
    }
  });

  publishRef.current = syncPublish;

  const runMatching = useCallback(
    async (finalText: string) => {
      const outcome = await evaluateTranscript(
        finalText,
        presentation.slides,
        currentSlideRef.current,
        lastAdvanceAtRef.current,
        statusRef.current
      );

      if (!outcome) return;

      const now = Date.now();

      if (outcome.shouldAdvance && outcome.nextSlideIndex !== null) {
        setState((prev) => ({
          ...prev,
          currentSlide: outcome.nextSlideIndex!,
          confidence: outcome.result?.score ?? 0,
          candidateSlide: outcome.result?.slideIndex ?? null,
          status: "listening",
          lastAdvanceAt: now,
          lastMatcherResult: outcome.result,
        }));

        syncPublish({
          type: "SLIDE_CHANGE",
          slideIndex: outcome.nextSlideIndex,
          timestamp: now,
        });
        syncPublish({
          type: "CONFIDENCE_UPDATE",
          confidence: outcome.result?.score ?? 0,
          candidateSlide: outcome.result?.slideIndex ?? null,
        });
        return;
      }

      patchState({
        confidence: outcome.result?.score ?? 0,
        candidateSlide: outcome.result?.slideIndex ?? null,
        status: outcome.nextStatus,
        lastMatcherResult: outcome.result,
      });

      syncPublish({
        type: "CONFIDENCE_UPDATE",
        confidence: outcome.result?.score ?? 0,
        candidateSlide: outcome.result?.slideIndex ?? null,
      });
      syncPublish({ type: "STATUS_UPDATE", status: outcome.nextStatus });
    },
    [evaluateTranscript, patchState, presentation.slides, setState, syncPublish]
  );

  const throttledMatch = useMemo(
    () =>
      throttle((finalText: string) => {
        void runMatching(finalText);
      }, 300),
    [runMatching]
  );

  useEffect(() => {
    if (mode !== "presenter") return;
    if (!speech.isListening && speech.finalTranscript.length === 0) return;

    const fullFinal = speech.finalTranscript;
    if (fullFinal.length > lastFinalLengthRef.current) {
      const newSegment = fullFinal.slice(lastFinalLengthRef.current).trim();
      if (newSegment) {
        bufferRef.current.addFinal(newSegment);
      }
      lastFinalLengthRef.current = fullFinal.length;
    }

    if (speech.interimTranscript) {
      bufferRef.current.setInterim(speech.interimTranscript);
    } else {
      bufferRef.current.clearInterim();
    }

    const bufferState = bufferRef.current.getState();
    patchState({
      transcript: bufferState.finalText,
      interimTranscript: bufferState.interimText,
      isListening: speech.isListening,
      status:
        state.status === "paused"
          ? "paused"
          : speech.error
            ? "error"
            : state.status === "idle"
              ? "listening"
              : state.status,
    });

    syncPublish({
      type: "TRANSCRIPT_UPDATE",
      transcript: bufferState.finalText,
      interimTranscript: bufferState.interimText,
    });

    throttledMatch(bufferState.finalText);
  }, [
    mode,
    patchState,
    speech.finalTranscript,
    speech.interimTranscript,
    speech.isListening,
    speech.error,
    state.status,
    syncPublish,
    throttledMatch,
  ]);

  useEffect(() => {
    if (speech.error) {
      patchState({ status: "error", isListening: false });
    }
  }, [patchState, speech.error]);

  const goNext = useCallback(() => {
    applySlideChange(currentSlideRef.current + 1);
  }, [applySlideChange]);

  const goPrevious = useCallback(() => {
    applySlideChange(currentSlideRef.current - 1);
  }, [applySlideChange]);

  const startListening = useCallback(() => {
    speech.start();
    patchState({ status: "listening", isListening: true });
    syncPublish({ type: "RESUME" });
    syncPublish({ type: "STATUS_UPDATE", status: "listening" });
  }, [patchState, speech, syncPublish]);

  const stopListening = useCallback(() => {
    speech.stop();
    patchState({ status: "paused", isListening: false });
    syncPublish({ type: "PAUSE" });
    syncPublish({ type: "STATUS_UPDATE", status: "paused" });
  }, [patchState, speech, syncPublish]);

  const togglePause = useCallback(() => {
    if (state.isListening) stopListening();
    else startListening();
  }, [startListening, state.isListening, stopListening]);

  const restartRecognition = useCallback(() => {
    bufferRef.current.reset();
    lastFinalLengthRef.current = 0;
    resetMatcher();
    speech.restart();
    resetTranscriptState();
  }, [resetMatcher, resetTranscriptState, speech]);

  const currentSlideData = getSlide(state.currentSlide);
  const nextSlideData = getSlide(state.currentSlide + 1);

  return {
    presentation,
    state,
    currentSlideData,
    nextSlideData,
    slideCount: getSlideCount(),
    speech,
    showTranscript,
    setShowTranscript,
    compactMode,
    setCompactMode,
    debugOpen,
    setDebugOpen,
    goNext,
    goPrevious,
    startListening,
    stopListening,
    togglePause,
    restartRecognition,
    applySlideChange,
  };
}

export type PresentationController = ReturnType<
  typeof usePresentationController
>;
