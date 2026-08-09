import { MATCH_CONFIG } from "../config";
import {
  MatcherResult,
  PresentationSlide,
  SlideMatcher,
} from "../presentation/presentationTypes";
import { anchorMatchScore } from "./anchorMatcher";
import { fuzzyMatchScore } from "./fuzzyMatcher";
import { sequenceScore } from "./sequenceScorer";

export function scoreSlide(
  transcript: string,
  slide: PresentationSlide,
  currentSlide: number,
  slideCount: number
): MatcherResult {
  const fuzzy = fuzzyMatchScore(transcript, slide.script);
  const anchor = anchorMatchScore(transcript, slide.anchors);
  const sequence = sequenceScore(slide.index, currentSlide, slideCount);

  const score =
    MATCH_CONFIG.fuzzyWeight * fuzzy +
    MATCH_CONFIG.anchorWeight * anchor.score +
    MATCH_CONFIG.sequenceWeight * sequence;

  return {
    slideIndex: slide.index,
    score: Math.min(1, Math.max(0, score)),
    fuzzyScore: fuzzy,
    anchorScore: anchor.score,
    sequenceScore: sequence,
    matchedAnchors: anchor.matchedAnchors,
  };
}

export function scoreAllSlides(
  transcript: string,
  slides: PresentationSlide[],
  currentSlide: number
): MatcherResult[] {
  return slides
    .map((slide) => scoreSlide(transcript, slide, currentSlide, slides.length))
    .sort((a, b) => b.score - a.score);
}

export class LocalSlideMatcher implements SlideMatcher {
  async match(
    transcript: string,
    slides: PresentationSlide[],
    currentSlide: number
  ): Promise<MatcherResult | null> {
    const trimmed = transcript.trim();
    if (!trimmed || slides.length === 0) return null;

    const results = scoreAllSlides(trimmed, slides, currentSlide);
    return results[0] ?? null;
  }
}

export const defaultSlideMatcher = new LocalSlideMatcher();

export function isJumpAllowed(
  result: MatcherResult,
  currentSlide: number
): boolean {
  const distance = Math.abs(result.slideIndex - currentSlide);
  if (distance <= MATCH_CONFIG.maxAutomaticJumpDistance) {
    return true;
  }

  return (
    result.anchorScore >= MATCH_CONFIG.strongAnchorThreshold &&
    result.score >= MATCH_CONFIG.distantJumpMinScore
  );
}
