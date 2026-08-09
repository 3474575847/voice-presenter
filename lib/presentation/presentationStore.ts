import { Presentation, validatePresentation } from "./presentationTypes";
import { samplePresentation } from "./samplePresentation";

let activePresentation: Presentation = samplePresentation;

export function getPresentation(): Presentation {
  return activePresentation;
}

export function setPresentation(presentation: Presentation): void {
  activePresentation = validatePresentation(presentation);
}

export function getSlide(index: number) {
  const presentation = getPresentation();
  if (index < 0 || index >= presentation.slides.length) {
    return null;
  }
  return presentation.slides[index];
}

export function getSlideCount(): number {
  return getPresentation().slides.length;
}

export function clampSlideIndex(index: number): number {
  const count = getSlideCount();
  return Math.max(0, Math.min(count - 1, index));
}
