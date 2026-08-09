"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  createSyncChannel,
  OutgoingPresentationMessage,
  PresentationSyncChannel,
} from "@/lib/sync/broadcastChannel";
import { PresentationMessage } from "@/lib/sync/messageTypes";

export function usePresentationSync(
  source: "presenter" | "audience",
  onMessage: (message: PresentationMessage) => void
) {
  const channelRef = useRef<PresentationSyncChannel | null>(null);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  useEffect(() => {
    const channel = createSyncChannel(source);
    channelRef.current = channel;
    const unsubscribe = channel.subscribe((message) => {
      onMessageRef.current(message);
    });

    channel.publish({ type: "REQUEST_STATE" });

    return () => {
      unsubscribe();
      channel.close();
    };
  }, [source]);

  const publish = useCallback(
    (message: OutgoingPresentationMessage) => {
      channelRef.current?.publish(message);
    },
    []
  );

  return { publish };
}
