"use client";

import { motion } from "framer-motion";
import { PresentationSlide } from "@/lib/presentation/presentationTypes";

interface SlideRendererProps {
  slide: PresentationSlide;
}

export function SlideRenderer({ slide }: SlideRendererProps) {
  return (
    <div className="flex h-full w-full flex-col justify-center px-16 py-12 text-white">
      <p className="mb-4 text-sm uppercase tracking-[0.3em] text-white/50">
        Slide {slide.index + 1}
      </p>
      <h1 className="mb-8 max-w-4xl text-5xl font-semibold leading-tight md:text-6xl">
        {slide.title}
      </h1>
      <p className="max-w-3xl text-xl leading-relaxed text-white/80 md:text-2xl">
        {slide.script}
      </p>
    </div>
  );
}

interface SlideTransitionProps {
  slideKey: string;
  children: React.ReactNode;
}

export function SlideTransition({ slideKey, children }: SlideTransitionProps) {
  return (
    <motion.div
      key={slideKey}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="absolute inset-0"
    >
      {children}
    </motion.div>
  );
}
