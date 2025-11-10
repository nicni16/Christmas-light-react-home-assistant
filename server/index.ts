// Fix: Changed import to use the express namespace, preventing type conflicts with global DOM types.
// FIX: Import `Request`, `Response`, and `Express` types directly from express to resolve type conflicts.
import express, { Request, Response, Express } from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import cors from 'cors';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

// Load environment variables from .env file
dotenv.config();

// Define __dirname for ES modules as it's not available by default.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Fix: Use express.Express type to avoid ambiguity.
// FIX: Use the imported `Express` type.
const app: Express = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the React app
// Fix: Correct path to vite build output directory
const clientBuildPath = path.join(__dirname, '../dist');
// Fix: The original code was correct, but type resolution issues can cause errors on this line. The import change should resolve this.
app.use('/', express.static(clientBuildPath));

// WebSocket connection handling
wss.on('connection', (ws: WebSocket) => {
  console.log('Client connected via WebSocket');
  ws.on('close', () => {
    console.log('Client disconnected');
  });
  ws.on('error', (error) => {
    console.error('WebSocket Error:', error);
  });
});

// API endpoint for Home Assistant triggers
// Fix: Using namespaced express.Request and express.Response types to prevent conflicts with DOM types.
// FIX: Use imported `Request` and `Response` types.
app.post('/api/trigger', (req: Request, res: Response) => {
  const { triggerId } = req.body;
  if (!triggerId) {
    return res.status(400).json({ error: 'triggerId is required' });
  }

  console.log(`Received trigger: ${triggerId}`);

  // Broadcast the trigger to all connected clients
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ type: 'trigger', payload: { triggerId } }));
    }
  });

  res.status(200).json({ message: 'Trigger received and broadcasted' });
});

// New AI Pattern Generation Endpoint
// Fix: Using namespaced express.Request and express.Response types to prevent conflicts with DOM types.
// FIX: Use imported `Request` and `Response` types.
app.post('/api/generate-pattern', async (req: Request, res: Response) => {
  const { prompt, rows, cols } = req.body;
  if (!prompt || !rows || !cols) {
    return res.status(400).json({ error: 'prompt, rows, and cols are required' });
  }
  
  const ledCount = rows * cols;

  if (!process.env.API_KEY) {
    return res.status(500).json({ error: 'API_KEY is not configured on the server.' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const responseSchema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          duration: {
            type: Type.NUMBER,
            description: 'The duration of this frame in milliseconds. Must be between 50 and 5000.',
          },
          colors: {
            type: Type.ARRAY,
            items: {
              type: Type.STRING,
              description: 'A valid hex color string (e.g., "#RRGGBB").',
            },
            description: `An array of hex color strings. The length of this array must be exactly ${ledCount}.`,
          },
        },
        required: ['duration', 'colors'],
      },
    };

    const systemInstruction = `You are an expert animator for LED light strips. Your task is to generate a sequence of frames for a WLED-compatible light matrix based on a user's description. The output must be a valid JSON array of frame objects that strictly adheres to the provided schema. Each frame object must have a 'duration' in milliseconds and a 'colors' array containing hex color strings for each LED. The length of the 'colors' array must exactly match the total number of LEDs (${ledCount}). Consider the 2D layout of ${rows} rows and ${cols} columns when creating animations like wipes, scrolls, or matrix effects. Keep animations short and creative, typically between 3 and 15 frames.`;
    
    const fullPrompt = `Create an animation for a matrix with ${rows} rows and ${cols} columns. The animation should be: "${prompt}".`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema,
      },
    });

    const jsonResponse = JSON.parse(response.text);
    res.json(jsonResponse);

  } catch (error) {
    console.error('AI generation failed:', error);
    res.status(500).json({ error: 'Failed to generate pattern with AI.' });
  }
});

// All other GET requests not handled before will return our React app
// Fix: Using namespaced express.Request and express.Response types to prevent conflicts with DOM types.
// FIX: Use imported `Request` and `Response` types.
app.get('*', (req: Request, res: Response) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});

server.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});