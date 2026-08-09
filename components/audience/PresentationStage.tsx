"use client";

import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { PresentationController } from "@/hooks/usePresentationController";
import { SlideRenderer } from "./SlideRenderer";
import { SlideTransition } from "./SlideTransition";

interface PresentationStageProps {
  controller: PresentationController;
}

export function PresentationStage({ controller }: PresentationStageProps) {
  const { currentSlideData, state, goNext, goPrevious } = controller;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        goNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrevious();
      } else if (event.key === "Escape") {
        if (document.fullscreenElement) {
          void document.exitFullscreen();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrevious]);

  if (!currentSlideData) {
    return (
      <div className="flex h-screen items-center justify-center bg-black text-white">
        No slide available.
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950">
      <AnimatePresence mode="wait">
        <SlideTransition slideKey={currentSlideData.id}>
          <SlideRenderer slide={currentSlideData} />
        </SlideTransition>
      </AnimatePresence>
      <div className="pointer-events-none absolute bottom-6 right-8 text-sm text-white/30">
        {state.currentSlide + 1} / {controller.slideCount}
      </div>
    </div>
  );
}
