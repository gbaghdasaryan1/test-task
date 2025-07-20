import { useState } from 'react'
import type { TranscriptionResult } from './types';
import AudioRecorder from './AudioRecorder';

function App(){
  const [results, setResults] = useState<TranscriptionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleTranscriptionResult = (result: TranscriptionResult): void => {
    setResults(result);
    setIsProcessing(false);
    setError(null);
  };

  const handleTranscriptionError = (error: string): void => {
    setError(error);
    setIsProcessing(false);
  };

  const handleProcessingStart = (): void => {
    setIsProcessing(true);
    setError(null);
  };

  return (
    <div style={{width:"100%", padding: '20px', fontFamily: 'Arial, sans-serif', display:"flex", flexDirection: "column", alignItems: "center", }}>
      <h1>Speech Translator</h1>
      <p>Record audio in English and get Spanish translation</p>
      
      <AudioRecorder 
        onResult={handleTranscriptionResult}
        onError={handleTranscriptionError}
        onProcessingStart={handleProcessingStart}
      />

      {isProcessing && (
        <div style={{ margin: '20px 0', color: '#666' }}>
          Processing audio...
        </div>
      )}

      {error && (
        <div style={{ 
          margin: '20px 0', 
          padding: '10px', 
          backgroundColor: '#ffebee', 
          color: '#c62828',
          borderRadius: '4px'
        }}>
          <strong>Error:</strong> {error}

          <small>{error}</small>
        </div>
      )}

      {results && (
        <div style={{ marginTop: '20px' }}>
          <h3>Results:</h3>
          
          <div style={{ 
            margin: '10px 0', 
            padding: '15px', 
            backgroundColor: '#f5f5f5', 
            borderRadius: '4px' 
          }}>
            <h4>Original (English):</h4>
            <p>{results.transcription}</p>
          </div>

          <div style={{ 
            margin: '10px 0', 
            padding: '15px', 
            backgroundColor: '#e8f5e8', 
            borderRadius: '4px' 
          }}>
            <h4>Translation (Spanish):</h4>
            <p>{results.translation}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App