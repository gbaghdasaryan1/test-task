// API Response Types
export interface TranscriptionResult {
  success: boolean;
  transcription: string;
  translation: string;
}

export interface ApiError {
  error: string;
  details?: string;
}

// Component Props Types
export interface AudioRecorderProps {
  onResult: (result: TranscriptionResult) => void;
  onError: (error: string) => void;
  onProcessingStart: () => void;
}

// Recording State Types
export interface RecordingState {
  isRecording: boolean;
  recordingTime: number;
  mediaRecorder: MediaRecorder | null;
}

// Audio Configuration
export interface AudioConfig {
  echoCancellation: boolean;
  noiseSuppression: boolean;
  sampleRate: number;
}

// Server Health Response
export interface HealthResponse {
  status: string;
  timestamp: string;
}