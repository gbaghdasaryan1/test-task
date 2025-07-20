# Speech Translator App

A full-stack JavaScript application that records speech, transcribes it using OpenAI Whisper, and translates it to Spanish using GPT.

## Project Structure

```
speech-translator-app/
├── package.json (root)
├── client/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   └── components/
│   │       └── AudioRecorder.jsx
└── server/
    ├── package.json
    └── index.js
```

## Setup Instructions

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (root, server, client)
npm run install-all
```

### 2. Set Environment Variables

Create a `.env` file in the `server/` directory:

```bash
# server/.env
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Run the Application

```bash
# Start both client and server concurrently
npm run dev
```

This will start:
- React client on http://localhost:3000
- Express server on http://localhost:3001

## How It Works

1. **Frontend**: React app with audio recording using MediaRecorder API
2. **Audio Recording**: Captures microphone input and creates audio blob
3. **Upload**: Sends audio file to server via multipart form data
4. **Transcription**: Server uses OpenAI Whisper API to transcribe audio to text
5. **Translation**: Server uses OpenAI GPT-4o-mini to translate English text to Spanish
6. **Display**: Client displays both original transcription and Spanish translation

## API Endpoints

### POST /api/transcribe
- **Purpose**: Transcribe audio and translate to Spanish
- **Input**: `multipart/form-data` with audio file
- **Output**: JSON with transcription and translation

### GET /api/health
- **Purpose**: Health check
- **Output**: Server status

## Testing with cURL

### Test with audio file:

```bash
# Test transcription endpoint with a .wav file
curl -X POST http://localhost:3001/api/transcribe \
  -F "audio=@test-audio.wav" \
  -H "Content-Type: multipart/form-data"
```

### Expected JSON Response:

```json
{
  "success": true,
  "transcription": "Hello, how are you today?",
  "translation": "Hola, ¿cómo estás hoy?"
}
```

### Error Response Example:

```json
{
  "error": "No audio file provided"
}
```

### Health Check:

```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2025-08-14T12:00:00.000Z"
}
```

## Browser Permissions

The application requires microphone access. Make sure to:
1. Allow microphone permissions when prompted
2. Use HTTPS in production (required for microphone access)
3. Test in modern browsers (Chrome, Firefox, Safari, Edge)

## Supported Audio Formats

- WebM (preferred for web recording)
- WAV (for testing)
- MP3, M4A (for testing)

## Notes

- Audio files are temporarily stored in `server/uploads/` and cleaned up after processing
- Maximum file size: 25MB
- The app uses Whisper-1 model for transcription
- Translation uses GPT-4o-mini for cost efficiency
- CORS is enabled for cross-origin requests

## Troubleshooting

1. **Microphone not working**: Check browser permissions
2. **API errors**: Verify OpenAI API key is set correctly
3. **File upload fails**: Check file size (max 25MB)
4. **Server not starting**: Make sure port 3001 is available