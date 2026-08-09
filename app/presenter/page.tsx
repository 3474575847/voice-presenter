"use client";

import { PresenterHUD } from "@/components/presenter/PresenterHUD";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { usePresentationController } from "@/hooks/usePresentationController";
import { useEffect } from "react";

export default function PresenterPage() {
  const controller = usePresentationController("presenter");

  useEffect(() => {
    document.body.classList.add("presenter-shell");
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
    return () => {
      document.body.classList.remove("presenter-shell");
      document.documentElement.style.background = "";
      document.body.style.background = "";
    };
  }, []);

  return (
    <ErrorBoundary>
      <div className="presenter-shell min-h-screen bg-transparent">
        <PresenterHUD controller={controller} />
      </div>
    </ErrorBoundary>
  );
}
