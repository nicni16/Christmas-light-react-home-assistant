import express from 'express';
// FIX: Correctly import GoogleGenAI and Type from @google/genai
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Validate API Key
if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set. Please create a .env file with API_KEY.");
}

// FIX: Initialize GoogleGenAI with an object containing the apiKey
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ledFrameSchema = {
    type: Type.OBJECT,
    properties: {
        duration: {
            type: Type.NUMBER,
            description: 'The duration this frame should be displayed, in milliseconds (e.g., 100).',
        },
        colors: {
            type: Type.ARRAY,
            description: 'An array of hex color strings for each LED.',
            items: {
                type: Type.STRING,
                description: 'A hex color string, e.g., "#ff0000" for red.',
            },
        },
    },
    required: ['duration', 'colors'],
};

app.post('/api/generate-pattern', async (req, res) => {
    const { prompt, rows, cols } = req.body;

    if (!prompt || !rows || !cols) {
        return res.status(400).json({ error: 'Missing required parameters: prompt, rows, cols.' });
    }

    const ledCount = rows * cols;
    if (ledCount <= 0 || ledCount > 1500) {
        return res.status(400).json({ error: 'Invalid dimensions. Total LEDs must be between 1 and 1500.' });
    }

    const fullPrompt = `
      You are an expert LED animation designer.
      Create a sequence of frames for an LED animation on a ${rows}x${cols} grid (${ledCount} total LEDs).
      The user wants an animation described as: "${prompt}".
      
      IMPORTANT RULES:
      1.  You MUST return a valid JSON array of frame objects.
      2.  Each frame object must have two properties: "duration" (number, in milliseconds) and "colors" (an array of strings).
      3.  The "colors" array MUST contain exactly ${ledCount} strings.
      4.  Each string in the "colors" array MUST be a valid 7-character hex color code (e.g., "#RRGGBB").
      5.  The LEDs are arranged in row-major order. The first ${cols} colors are for the first row, the next ${cols} for the second, and so on.
      6.  Create a smooth and visually appealing animation. A good animation has between 5 and 20 frames.
    `;

    try {
        // FIX: Use ai.models.generateContent to generate content
        const response = await ai.models.generateContent({
            // FIX: Use a modern, recommended model like gemini-2.5-flash
            model: 'gemini-2.5-flash',
            contents: fullPrompt,
            config: {
                // FIX: Set responseMimeType to application/json for JSON output
                responseMimeType: 'application/json',
                // FIX: Provide a responseSchema to enforce the output structure
                responseSchema: {
                    type: Type.ARRAY,
                    items: ledFrameSchema,
                },
            },
        });

        // FIX: Extract the generated text directly from the .text property of the response
        const jsonText = response.text.trim();
        
        const frames = JSON.parse(jsonText);
        if (!Array.isArray(frames)) {
            throw new Error("Generated response is not a JSON array.");
        }
        
        for(const frame of frames) {
            if (frame.colors.length !== ledCount) {
                 console.warn(`Gemini returned a frame with ${frame.colors.length} colors, expected ${ledCount}. This may cause rendering issues.`);
            }
        }

        res.json(frames);

    } catch (error) {
        console.error('Error generating pattern with AI:', error);
        const message = error instanceof Error ? error.message : 'An unknown error occurred';
        res.status(500).json({ error: `Failed to generate AI pattern. ${message}` });
    }
});

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
