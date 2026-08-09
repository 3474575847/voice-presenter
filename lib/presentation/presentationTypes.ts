import { z } from "zod";

export const PresentationSlideSchema = z.object({
  id: z.string(),
  index: z.number().int().min(0),
  title: z.string(),
  script: z.string(),
  anchors: z.array(z.string()).min(1),
  notes: z.array(z.string()).optional(),
  minConfidence: z.number().min(0).max(1).optional(),
});

export const PresentationSchema = z.object({
  id: z.string(),
  title: z.string(),
  slides: z.array(PresentationSlideSchema).min(1),
});

export type PresentationSlide = z.infer<typeof PresentationSlideSchema>;
export type Presentation = z.infer<typeof PresentationSchema>;

export type RecognitionStatus =
  | "idle"
  | "listening"
  | "matching"
  | "confident"
  | "off-script"
  | "paused"
  | "error";

export interface MatcherResult {
  slideIndex: number;
  score: number;
  fuzzyScore: number;
  anchorScore: number;
  sequenceScore: number;
  matchedAnchors: string[];
}

export interface PresentationState {
  currentSlide: number;
  transcript: string;
  interimTranscript: string;
  confidence: number;
  status: RecognitionStatus;
  isListening: boolean;
  candidateSlide: number | null;
  lastAdvanceAt: number;
  lastMatcherResult: MatcherResult | null;
}

export interface SlideMatcher {
  match(
    transcript: string,
    slides: PresentationSlide[],
    currentSlide: number
  ): Promise<MatcherResult | null>;
}

export function validatePresentation(data: unknown): Presentation {
  return PresentationSchema.parse(data);
}
