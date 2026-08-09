import { tokenize, normalizeTranscript } from "../speech/normalizeTranscript";

export interface AnchorMatchResult {
  score: number;
  matchedAnchors: string[];
}

function anchorInTranscript(anchor: string, normalizedTranscript: string): boolean {
  const normalizedAnchor = normalizeTranscript(anchor);
  if (!normalizedAnchor) return false;
  return normalizedTranscript.includes(normalizedAnchor);
}

export function anchorMatchScore(
  transcript: string,
  anchors: string[]
): AnchorMatchResult {
  const normalized = normalizeTranscript(transcript);
  if (!normalized || anchors.length === 0) {
    return { score: 0, matchedAnchors: [] };
  }

  const matchedAnchors: string[] = [];
  let weightedScore = 0;

  for (const anchor of anchors) {
    if (anchorInTranscript(anchor, normalized)) {
      matchedAnchors.push(anchor);
      const anchorTokens = tokenize(anchor).length;
      const weight = Math.min(1, 0.5 + anchorTokens * 0.15);
      weightedScore += weight;
    }
  }

  const maxPossible = anchors.reduce((sum, anchor) => {
    const anchorTokens = tokenize(anchor).length;
    return sum + Math.min(1, 0.5 + anchorTokens * 0.15);
  }, 0);

  const score = maxPossible > 0 ? Math.min(1, weightedScore / maxPossible) : 0;

  return { score, matchedAnchors };
}
