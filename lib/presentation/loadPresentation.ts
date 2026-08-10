import { setPresentation } from "./presentationStore";
import { Presentation, validatePresentation } from "./presentationTypes";

export async function loadPresentationFromUrl(url: string): Promise<Presentation> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load presentation: ${response.status}`);
  }
  const data: unknown = await response.json();
  const presentation = validatePresentation(data);
  setPresentation(presentation);
  return presentation;
}

export function loadPresentationFromJson(data: unknown): Presentation {
  const presentation = validatePresentation(data);
  setPresentation(presentation);
  return presentation;
}
