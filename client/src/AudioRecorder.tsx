/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef } from 'react';
import type { AudioRecorderProps, TranscriptionResult, ApiError } from './types';

const AudioRecorder: React.FC<AudioRecorderProps> = ({ 
  onResult, 
  onError, 
  onProcessingStart 
}) => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingTime, setRecordingTime] = useState<number>(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  const startRecording = async (): Promise<void> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { 
          type: 'audio/webm;codecs=opus' 
        });
        sendAudioToServer(audioBlob);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
      onError('Failed to access microphone. Please check permissions.');
    }
  };

  const stopRecording = (): void => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const sendAudioToServer = async (audioBlob: Blob): Promise<void> => {
    try {
      onProcessingStart();
      
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData
      });

      const data: TranscriptionResult | ApiError = await response.json();

      if (!response.ok) {
        const errorData = data as ApiError;
        throw new Error(errorData.error || 'Server error');
      }

      const successData = data as TranscriptionResult;
      if (successData.success) {
        onResult(successData);
      } else {
        throw new Error('Transcription failed');
      }

    } catch (error) {
      console.error('Error sending audio:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process audio';
      onError(errorMessage);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div>
      <button 
        onClick={isRecording ? stopRecording : startRecording}
        style={{
          padding: '15px 30px',
          fontSize: '16px',
          backgroundColor: isRecording ? '#f44336' : '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          minWidth: '200px'
        }}
      >
        {isRecording ? 'Stop Recording' : 'Start Recording'}
      </button>

      {isRecording && (
        <div style={{ 
          marginTop: '10px', 
          fontSize: '18px', 
          color: '#f44336' 
        }}>
          ⏺ Recording: {formatTime(recordingTime)}
        </div>
      )}

      <div style={{ 
        marginTop: '10px', 
        fontSize: '14px', 
        color: '#666' 
      }}>
        {isRecording 
          ? 'Speak clearly into your microphone...' 
          : 'Click to start recording your voice'
        }
      </div>
    </div>
  );
};

export default AudioRecorder;