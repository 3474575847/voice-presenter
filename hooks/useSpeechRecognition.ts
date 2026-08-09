"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SPEECH_CONFIG } from "@/lib/config";
import {
  SpeechRecognitionError,
  UseSpeechRecognitionReturn,
} from "@/lib/speech/speechTypes";

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface BrowserSpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: Event & { error?: string; message?: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

declare global {
  interface Window {
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    SpeechRecognition?: new () => BrowserSpeechRecognition;
  }
}

function getRecognitionCtor():
  | (new () => BrowserSpeechRecognition)
  | undefined {
  if (typeof window === "undefined") return undefined;
  return window.webkitSpeechRecognition ?? window.SpeechRecognition;
}

export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<SpeechRecognitionError | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const shouldListenRef = useRef(false);
  const restartAttemptsRef = useRef(0);
  const finalPartsRef = useRef<string[]>([]);

  const isSupported = typeof window !== "undefined" && !!getRecognitionCtor();

  const resetTranscripts = useCallback(() => {
    finalPartsRef.current = [];
    setTranscript("");
    setInterimTranscript("");
    setFinalTranscript("");
  }, []);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    restartAttemptsRef.current = 0;
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setError({
        code: "unsupported",
        message: "Live speech recognition is not supported in this environment.",
      });
      return;
    }

    shouldListenRef.current = true;
    setError(null);

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      restartAttemptsRef.current = 0;
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) {
          finalPartsRef.current.push(text.trim());
        } else {
          interim += text;
        }
      }

      const finals = finalPartsRef.current.join(" ").trim();
      setFinalTranscript(finals);
      setInterimTranscript(interim.trim());
      setTranscript([finals, interim.trim()].filter(Boolean).join(" ").trim());
    };

    recognition.onerror = (event) => {
      const code = (event as Event & { error?: string }).error ?? "unknown";
      if (code === "not-allowed" || code === "service-not-allowed") {
        shouldListenRef.current = false;
        setError({
          code,
          message: "Microphone access required.",
        });
      } else if (code !== "aborted" && code !== "no-speech") {
        setError({
          code,
          message: `Speech recognition error: ${code}`,
        });
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (
        shouldListenRef.current &&
        restartAttemptsRef.current < SPEECH_CONFIG.maxRestartAttempts
      ) {
        restartAttemptsRef.current += 1;
        window.setTimeout(() => {
          if (shouldListenRef.current) {
            try {
              recognition.start();
            } catch {
              setError({
                code: "restart-failed",
                message: "Failed to restart speech recognition.",
              });
            }
          }
        }, SPEECH_CONFIG.restartDelayMs);
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (err) {
      shouldListenRef.current = false;
      setError({
        code: "start-failed",
        message:
          err instanceof Error ? err.message : "Failed to start recognition.",
      });
    }
  }, []);

  const restart = useCallback(() => {
    stop();
    resetTranscripts();
    window.setTimeout(() => start(), 200);
  }, [resetTranscripts, start, stop]);

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      recognitionRef.current?.abort();
    };
  }, []);

  return {
    transcript,
    interimTranscript,
    finalTranscript,
    isListening,
    isSupported,
    error,
    start,
    stop,
    restart,
  };
}
