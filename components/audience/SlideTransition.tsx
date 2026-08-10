"use client";

import { motion } from "framer-motion";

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
