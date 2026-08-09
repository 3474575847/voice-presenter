import { tokenize } from "../speech/normalizeTranscript";

function bigrams(tokens: string[]): string[] {
  const result: string[] = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    result.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return result;
}

function jaccard(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  for (const item of Array.from(setA)) {
    if (setB.has(item)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function fuzzyMatchScore(transcript: string, script: string): number {
  const transcriptTokens = tokenize(transcript);
  const scriptTokens = tokenize(script);

  if (transcriptTokens.length === 0 || scriptTokens.length === 0) {
    return 0;
  }

  const tokenScore = jaccard(transcriptTokens, scriptTokens);
  const ngramScore = jaccard(
    bigrams(transcriptTokens),
    bigrams(scriptTokens)
  );

  const recentWindow = transcriptTokens.slice(-Math.min(24, transcriptTokens.length));
  const recentScore = jaccard(recentWindow, scriptTokens);

  return Math.min(1, tokenScore * 0.35 + ngramScore * 0.35 + recentScore * 0.3);
}
