"use client";

import { loadPresentationFromUrl } from "@/lib/presentation/loadPresentation";
import { useEffect } from "react";

export function PresentationLoader() {
  useEffect(() => {
    void loadPresentationFromUrl("/sample-presentation.json").catch(() => {
      // Sample JSON is optional; in-memory sample remains the fallback.
    });
  }, []);

  return null;
}
