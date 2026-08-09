const FILLER_WORDS = new Set([
  "um",
  "uh",
  "er",
  "ah",
  "like",
  "you know",
  "i mean",
  "sort of",
  "kind of",
]);

export function normalizeTranscript(text: string): string {
  let normalized = text.toLowerCase();

  normalized = normalized.replace(/['']/g, "'");
  normalized = normalized.replace(/[^\w\s']/g, " ");
  normalized = normalized.replace(/\s+/g, " ").trim();

  const tokens = normalized.split(" ");
  const filtered = tokens.filter((token) => !FILLER_WORDS.has(token));

  return filtered.join(" ");
}

export function tokenize(text: string): string[] {
  const normalized = normalizeTranscript(text);
  if (!normalized) return [];
  return normalized.split(" ").filter(Boolean);
}
