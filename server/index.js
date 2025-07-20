require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({
    dest: 'uploads/',
    limits: {
        fileSize: 25 * 1024 * 1024 // 25MB limit
    }
});

// Transcribe endpoint
app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No audio file provided' });
        }

        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({ error: 'OpenAI API key not configured' });
        }

        const audioFile = fs.createReadStream(req.file.path);

        console.log('Transcribing audio...');

        // Step 1: Transcribe with Whisper
        const transcription = await openai.audio.transcriptions.create({
            file: audioFile,
            model: 'whisper-1',
            language: 'en'
        });

        const transcribedText = transcription.text;
        console.log('Transcription:', transcribedText);

        // Step 2: Translate to Spanish
        console.log('Translating to Spanish...');
        const translation = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'user',
                    content: `Translate the following English text to Spanish: ${transcribedText}`
                }
            ],
            max_tokens: 500,
            temperature: 0.3
        });

        const spanishTranslation = translation.choices[0].message.content;
        console.log('Translation:', spanishTranslation);

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        // Return both transcription and translation
        res.json({
            success: true,
            transcription: transcribedText,
            translation: spanishTranslation
        });

    } catch (error) {
        console.error('Error processing audio:', error);

        // Clean up uploaded file if it exists
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            error: 'Failed to process audio',
            details: error.message
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Make sure to set OPENAI_API_KEY environment variable');
});