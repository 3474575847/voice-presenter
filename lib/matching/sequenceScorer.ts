export function sequenceScore(
  candidateIndex: number,
  currentSlide: number,
  slideCount: number
): number {
  if (slideCount <= 1) return 1;
  const distance = Math.abs(candidateIndex - currentSlide);

  if (distance === 0) return 1;
  if (distance === 1) return 0.85;
  if (distance === 2) return 0.55;
  if (distance === 3) return 0.35;

  const maxDistance = slideCount - 1;
  return Math.max(0, 0.2 - (distance / maxDistance) * 0.2);
}
