export interface SpeechRecognitionError {
  code: string;
  message: string;
}

export interface SpeechRecognitionHookState {
  transcript: string;
  interimTranscript: string;
  finalTranscript: string;
  isListening: boolean;
  isSupported: boolean;
  error: SpeechRecognitionError | null;
  isModelLoading?: boolean;
}

export interface SpeechRecognitionHookActions {
  start: () => void;
  stop: () => void;
  restart: () => void;
}

export type UseSpeechRecognitionReturn = SpeechRecognitionHookState &
  SpeechRecognitionHookActions;
