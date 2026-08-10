"use client";

import { PresentationSlide } from "@/lib/presentation/presentationTypes";

interface NextSlidePreviewProps {
  slide: PresentationSlide | null;
}

export function NextSlidePreview({ slide }: NextSlidePreviewProps) {
  if (!slide) return null;
  return (
    <p className="mt-1 line-clamp-2 text-xs text-white/50">{slide.script}</p>
  );
}
