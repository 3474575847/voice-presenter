"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEBUG, MATCH_CONFIG } from "@/lib/config";
import {
  createStabilityState,
  evaluateAdvance,
  StabilityState,
} from "@/lib/matching/confidence";
import { defaultSlideMatcher, isJumpAllowed } from "@/lib/matching/slideScorer";
import { transitionStatus } from "@/lib/matching/stateMachine";
import {
  clampSlideIndex,
  getPresentation,
  getSlide,
  getSlideCount,
} from "@/lib/presentation/presentationStore";
import {
  MatcherResult,
  PresentationState,
  RecognitionStatus,
} from "@/lib/presentation/presentationTypes";
import { TranscriptBuffer } from "@/lib/speech/transcriptBuffer";
import { throttle } from "@/lib/utils/timing";
import { OutgoingPresentationMessage } from "@/lib/sync/broadcastChannel";
import { usePresentationSync } from "./usePresentationSync";
import { useSpeechRecognition } from "./useSpeechRecognition";

const initialState = (): PresentationState => ({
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

export function usePresentationController(mode: "presenter" | "audience") {
  const [state, setState] = useState<PresentationState>(initialState);
  const [showTranscript, setShowTranscript] = useState(true);
  const [compactMode, setCompactMode] = useState(false);
  const [debugOpen, setDebugOpen] = useState(DEBUG);

  const stabilityRef = useRef<StabilityState>(createStabilityState());
  const bufferRef = useRef(
    new TranscriptBuffer(MATCH_CONFIG.rollingTranscriptSeconds)
  );
  const matchingRef = useRef(false);

  const speech = useSpeechRecognition();
  const presentation = useMemo(() => getPresentation(), []);

  const publishRef = useRef<(message: OutgoingPresentationMessage) => void>(
    () => undefined
  );

  const applySlideChange = useCallback(
    (slideIndex: number, fromRemote = false) => {
      const clamped = clampSlideIndex(slideIndex);
      setState((prev) => ({
        ...prev,
        currentSlide: clamped,
        candidateSlide: null,
        lastMatcherResult: null,
        status: prev.isListening ? "listening" : prev.status,
      }));
      stabilityRef.current = createStabilityState();
      bufferRef.current.clearInterim();

      if (!fromRemote && mode === "presenter") {
        publishRef.current({
          type: "SLIDE_CHANGE",
          slideIndex: clamped,
          timestamp: Date.now(),
        });
      }
    },
    [mode]
  );

  const { publish: syncPublish } = usePresentationSync(mode, (message) => {
    switch (message.type) {
      case "SLIDE_CHANGE":
        applySlideChange(message.slideIndex, true);
        break;
      case "TRANSCRIPT_UPDATE":
        if (mode === "audience") return;
        break;
      case "CONFIDENCE_UPDATE":
        if (mode === "audience") return;
        break;
      case "STATUS_UPDATE":
        setState((prev) => ({ ...prev, status: message.status }));
        break;
      case "REQUEST_STATE":
        if (mode === "presenter") {
          publishRef.current({
            type: "STATE_SNAPSHOT",
            slideIndex: state.currentSlide,
            status: state.status,
          });
        }
        break;
      case "STATE_SNAPSHOT":
        applySlideChange(message.slideIndex, true);
        setState((prev) => ({ ...prev, status: message.status }));
        break;
      default:
        break;
    }
  });

  publishRef.current = syncPublish;

  const runMatching = useCallback(
    async (finalText: string, interimText: string) => {
      if (matchingRef.current || !finalText.trim()) return;
      matchingRef.current = true;

      try {
        const slides = presentation.slides;
        const result = await defaultSlideMatcher.match(
          finalText,
          slides,
          state.currentSlide
        );

        const now = Date.now();
        let nextStatus: RecognitionStatus = "matching";

        if (result) {
          const level =
            result.score >= MATCH_CONFIG.highConfidenceThreshold
              ? "high"
              : result.score >= MATCH_CONFIG.possibleMatchThreshold
                ? "possible"
                : "low";

          if (level === "low") {
            nextStatus = transitionStatus(state.status, { type: "OFF_SCRIPT" });
          } else {
            nextStatus = transitionStatus(state.status, { type: "MATCHING" });
          }

          if (
            level !== "low" &&
            isJumpAllowed(result, state.currentSlide)
          ) {
            const { decision, stability } = evaluateAdvance(
              result,
              stabilityRef.current,
              state.currentSlide,
              state.lastAdvanceAt,
              now
            );
            stabilityRef.current = stability;

            if (decision.shouldAdvance) {
              const nextIndex = result.slideIndex;
              setState((prev) => ({
                ...prev,
                currentSlide: nextIndex,
                confidence: result.score,
                candidateSlide: result.slideIndex,
                status: "listening",
                lastAdvanceAt: now,
                lastMatcherResult: result,
              }));
              stabilityRef.current = createStabilityState();
              syncPublish({
                type: "SLIDE_CHANGE",
                slideIndex: nextIndex,
                timestamp: now,
              });
              syncPublish({
                type: "CONFIDENCE_UPDATE",
                confidence: result.score,
                candidateSlide: result.slideIndex,
              });
              return;
            }

            nextStatus =
              decision.nextStatus === "confident"
                ? "confident"
                : decision.nextStatus;
          }
        } else {
          nextStatus = transitionStatus(state.status, { type: "OFF_SCRIPT" });
        }

        setState((prev) => ({
          ...prev,
          confidence: result?.score ?? 0,
          candidateSlide: result?.slideIndex ?? null,
          status: nextStatus,
          lastMatcherResult: result,
        }));

        syncPublish({
          type: "CONFIDENCE_UPDATE",
          confidence: result?.score ?? 0,
          candidateSlide: result?.slideIndex ?? null,
        });
        syncPublish({ type: "STATUS_UPDATE", status: nextStatus });
      } finally {
        matchingRef.current = false;
      }
    },
    [presentation.slides, state.currentSlide, state.lastAdvanceAt, state.status, syncPublish]
  );

  const throttledMatch = useMemo(
    () => throttle((finalText: string, interimText: string) => {
      void runMatching(finalText, interimText);
    }, 300),
    [runMatching]
  );

  const lastFinalLengthRef = useRef(0);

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
    setState((prev) => ({
      ...prev,
      transcript: bufferState.finalText,
      interimTranscript: bufferState.interimText,
      isListening: speech.isListening,
      status:
        prev.status === "paused"
          ? "paused"
          : speech.error
            ? "error"
            : prev.status === "idle"
              ? "listening"
              : prev.status,
    }));

    syncPublish({
      type: "TRANSCRIPT_UPDATE",
      transcript: bufferState.finalText,
      interimTranscript: bufferState.interimText,
    });

    throttledMatch(bufferState.finalText, bufferState.interimText);
  }, [
    mode,
    speech.finalTranscript,
    speech.interimTranscript,
    speech.isListening,
    speech.error,
    syncPublish,
    throttledMatch,
  ]);

  useEffect(() => {
    if (speech.error) {
      setState((prev) => ({ ...prev, status: "error", isListening: false }));
    }
  }, [speech.error]);

  const goNext = useCallback(() => {
    applySlideChange(state.currentSlide + 1);
  }, [applySlideChange, state.currentSlide]);

  const goPrevious = useCallback(() => {
    applySlideChange(state.currentSlide - 1);
  }, [applySlideChange, state.currentSlide]);

  const startListening = useCallback(() => {
    speech.start();
    setState((prev) => ({
      ...prev,
      status: "listening",
      isListening: true,
    }));
    syncPublish({ type: "RESUME" });
    syncPublish({ type: "STATUS_UPDATE", status: "listening" });
  }, [speech, syncPublish]);

  const stopListening = useCallback(() => {
    speech.stop();
    setState((prev) => ({
      ...prev,
      status: "paused",
      isListening: false,
    }));
    syncPublish({ type: "PAUSE" });
    syncPublish({ type: "STATUS_UPDATE", status: "paused" });
  }, [speech, syncPublish]);

  const togglePause = useCallback(() => {
    if (state.isListening) stopListening();
    else startListening();
  }, [startListening, state.isListening, stopListening]);

  const restartRecognition = useCallback(() => {
    bufferRef.current.reset();
    lastFinalLengthRef.current = 0;
    stabilityRef.current = createStabilityState();
    speech.restart();
    setState((prev) => ({
      ...prev,
      transcript: "",
      interimTranscript: "",
      status: "listening",
      isListening: true,
    }));
  }, [speech]);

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
