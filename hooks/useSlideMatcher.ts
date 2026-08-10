"use client";

import { useCallback, useRef } from "react";
import { MATCH_CONFIG } from "@/lib/config";
import {
  createStabilityState,
  evaluateAdvance,
  StabilityState,
} from "@/lib/matching/confidence";
import { defaultSlideMatcher, isJumpAllowed } from "@/lib/matching/slideScorer";
import { transitionStatus } from "@/lib/matching/stateMachine";
import {
  MatcherResult,
  PresentationSlide,
  RecognitionStatus,
} from "@/lib/presentation/presentationTypes";

export interface SlideMatchOutcome {
  shouldAdvance: boolean;
  nextSlideIndex: number | null;
  nextStatus: RecognitionStatus;
  result: MatcherResult | null;
  stability: StabilityState;
}

export function useSlideMatcher() {
  const stabilityRef = useRef<StabilityState>(createStabilityState());
  const matchingRef = useRef(false);

  const resetMatcher = useCallback(() => {
    stabilityRef.current = createStabilityState();
  }, []);

  const evaluateTranscript = useCallback(
    async (
      transcript: string,
      slides: PresentationSlide[],
      currentSlide: number,
      lastAdvanceAt: number,
      currentStatus: RecognitionStatus
    ): Promise<SlideMatchOutcome | null> => {
      if (matchingRef.current || !transcript.trim()) return null;
      matchingRef.current = true;

      try {
        const result = await defaultSlideMatcher.match(
          transcript,
          slides,
          currentSlide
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
            nextStatus = transitionStatus(currentStatus, { type: "OFF_SCRIPT" });
          } else {
            nextStatus = transitionStatus(currentStatus, { type: "MATCHING" });
          }

          if (level !== "low" && isJumpAllowed(result, currentSlide)) {
            const { decision, stability } = evaluateAdvance(
              result,
              stabilityRef.current,
              currentSlide,
              lastAdvanceAt,
              now
            );
            stabilityRef.current = stability;

            if (decision.shouldAdvance) {
              stabilityRef.current = createStabilityState();
              return {
                shouldAdvance: true,
                nextSlideIndex: result.slideIndex,
                nextStatus: "listening",
                result,
                stability: stabilityRef.current,
              };
            }

            nextStatus =
              decision.nextStatus === "confident"
                ? "confident"
                : decision.nextStatus;
          }
        } else {
          nextStatus = transitionStatus(currentStatus, { type: "OFF_SCRIPT" });
        }

        return {
          shouldAdvance: false,
          nextSlideIndex: null,
          nextStatus,
          result,
          stability: stabilityRef.current,
        };
      } finally {
        matchingRef.current = false;
      }
    },
    []
  );

  return { evaluateTranscript, resetMatcher, stabilityRef };
}
