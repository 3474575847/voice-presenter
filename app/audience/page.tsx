"use client";

import { PresentationStage } from "@/components/audience/PresentationStage";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { usePresentationController } from "@/hooks/usePresentationController";

export default function AudiencePage() {
  const controller = usePresentationController("audience");

  return (
    <ErrorBoundary>
      <div className="audience-shell">
        <PresentationStage controller={controller} />
      </div>
    </ErrorBoundary>
  );
}
