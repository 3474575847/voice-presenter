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

function checkIsElectron(): boolean {
  if (typeof window === "undefined") return false;
  return window.electronAPI !== undefined;
}

export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<SpeechRecognitionError | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(false);

  const [engine, setEngine] = useState<"web-speech" | "vosk">(() => {
    return checkIsElectron() ? "vosk" : "web-speech";
  });

  const shouldListenRef = useRef(false);
  const restartAttemptsRef = useRef(0);
  const finalPartsRef = useRef<string[]>([]);

  // Web Speech API Ref
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  // Vosk Engine Refs
  const voskModelRef = useRef<any>(null);
  const voskRecognizerRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorNodeRef = useRef<ScriptProcessorNode | null>(null);

  const isSupported = typeof window !== "undefined";

  const resetTranscripts = useCallback(() => {
    finalPartsRef.current = [];
    setTranscript("");
    setInterimTranscript("");
    setFinalTranscript("");
  }, []);

  const stopVosk = useCallback(() => {
    if (processorNodeRef.current) {
      try {
        processorNodeRef.current.disconnect();
      } catch (e) {}
      processorNodeRef.current = null;
    }
    if (audioContextRef.current) {
      try {
        void audioContextRef.current.close();
      } catch (e) {}
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      } catch (e) {}
      mediaStreamRef.current = null;
    }
    if (voskRecognizerRef.current) {
      try {
        voskRecognizerRef.current.remove();
      } catch (e) {}
      voskRecognizerRef.current = null;
    }
    setIsListening(false);
  }, []);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    restartAttemptsRef.current = 0;

    if (engine === "web-speech") {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      stopVosk();
    }
  }, [engine, stopVosk]);

  const startVosk = useCallback(async () => {
    shouldListenRef.current = true;
    setError(null);
    setIsListening(false);

    try {
      // 1. Request microphone permission and setup stream
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: false,
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            channelCount: 1,
            sampleRate: 16000,
          },
        });
        mediaStreamRef.current = stream;
      } catch (err) {
        shouldListenRef.current = false;
        setError({
          code: "not-allowed",
          message: "Microphone access required.",
        });
        return;
      }

      if (!shouldListenRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      // 2. Load model if not already loaded
      if (!voskModelRef.current) {
        setIsModelLoading(true);
        try {
          const { createModel } = await import("vosk-browser");
          // Fast and official ccoreilly cdn small english model file
          const modelUrl = "https://ccoreilly.github.io/vosk-browser/models/vosk-model-small-en-us-0.15.tar.gz";
          voskModelRef.current = await createModel(modelUrl);
        } catch (err) {
          setIsModelLoading(false);
          shouldListenRef.current = false;
          stream.getTracks().forEach((t) => t.stop());
          setError({
            code: "model-failed",
            message: "Failed to download or load the offline speech model.",
          });
          return;
        }
        setIsModelLoading(false);
      }

      if (!shouldListenRef.current) {
        return;
      }

      // 3. Create audio context and recognizer
      const AudioCtxCtor = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioCtxCtor();
      audioContextRef.current = audioContext;

      const recognizer = new voskModelRef.current.KaldiRecognizer(audioContext.sampleRate);
      voskRecognizerRef.current = recognizer;

      recognizer.on("result", (message: any) => {
        const text = message.result?.text ? message.result.text.trim() : "";
        if (text) {
          finalPartsRef.current.push(text);
          const finals = finalPartsRef.current.join(" ").trim();
          setFinalTranscript(finals);
          setInterimTranscript("");
          setTranscript(finals);
        }
      });

      recognizer.on("partialresult", (message: any) => {
        const interim = message.result?.partial ? message.result.partial.trim() : "";
        setInterimTranscript(interim);
        const finals = finalPartsRef.current.join(" ").trim();
        setTranscript([finals, interim].filter(Boolean).join(" ").trim());
      });

      recognizer.on("error", (message: any) => {
        setError({
          code: "recognition-error",
          message: message.error || "Speech recognition error.",
        });
      });

      // 4. Connect audio graph
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      processorNodeRef.current = processor;

      processor.onaudioprocess = (event) => {
        if (voskRecognizerRef.current) {
          voskRecognizerRef.current.acceptWaveform(event.inputBuffer);
        }
      };

      source.connect(processor);
      processor.connect(audioContext.destination);

      setIsListening(true);
    } catch (err) {
      shouldListenRef.current = false;
      setError({
        code: "start-failed",
        message: err instanceof Error ? err.message : "Failed to start recognition.",
      });
      stopVosk();
    }
  }, [stopVosk]);

  const startWebSpeech = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      // Fallback to Vosk if Web Speech is unsupported
      setEngine("vosk");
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
        setIsListening(false);
      } else if (code === "network") {
        console.warn("Web Speech API network error (expected in Electron). Switching to local offline Vosk engine...");
        recognition.onend = null; // Prevent Web Speech from auto-restarting on end
        setEngine("vosk");
        recognition.stop();
        setIsListening(false);
      } else if (code !== "aborted" && code !== "no-speech") {
        setError({
          code,
          message: `Speech recognition error: ${code}`,
        });
        setIsListening(false);
      }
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

  const start = useCallback(() => {
    if (engine === "web-speech") {
      startWebSpeech();
    } else {
      void startVosk();
    }
  }, [engine, startVosk, startWebSpeech]);

  // If the engine mode changes (e.g. from network error fallback), restart under the new engine
  useEffect(() => {
    if (shouldListenRef.current) {
      stop();
      window.setTimeout(() => {
        start();
      }, 100);
    }
  }, [engine, start, stop]);

  const restart = useCallback(() => {
    stop();
    resetTranscripts();
    window.setTimeout(() => start(), 200);
  }, [resetTranscripts, start, stop]);

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      stopVosk();
    };
  }, [stopVosk]);

  return {
    transcript,
    interimTranscript,
    finalTranscript,
    isListening,
    isSupported,
    error,
    isModelLoading,
    start,
    stop,
    restart,
  };
}
