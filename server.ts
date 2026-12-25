import dotenv from 'dotenv';
dotenv.config();

import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const STORY_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Catchy viral YouTube/TikTok storytime title' },
    tagline: { type: 'string', description: 'Short punchy subtitle under 10 words' },
    checklistTitle: { type: 'string', description: 'Header text for the notebook intro card (e.g. my morning)' },
    checklistItems: {
      type: 'array',
      items: { type: 'string' },
      description: 'Exactly 3 short uppercase checklist items (2-3 words each)',
    },
    comments: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          user: { type: 'string' },
          text: { type: 'string' },
          likes: { type: 'string' },
        },
        required: ['user', 'text', 'likes'],
      },
      description: '4 relatable viewer comments for the phone scroll scene',
    },
    scenes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short 2-4 word scene label' },
          template: {
            type: 'string',
            enum: [
              'bus-chase',
              'bus-interior',
              'neighborhood',
              'split-screen',
              'checklist-intro',
              'bedroom-host',
              'phone-comments',
              'flashback',
              'bus-driver-pov',
              'ending-cta',
            ],
          },
          narration: {
            type: 'string',
            description: 'Spoken narration/dialogue line. Punchy, funny, relatable, conversational. 6-22 words.',
          },
          speaker: {
            type: 'string',
            enum: ['host', 'sister', 'driver', 'narrator'],
          },
          emotion: {
            type: 'string',
            enum: ['happy', 'shocked', 'panicked', 'sleepy', 'smug', 'laughing', 'zen', 'annoyed'],
          },
          camera: {
            type: 'string',
            enum: ['static', 'zoom-in', 'zoom-out', 'pan-right', 'pan-left', 'shake'],
          },
          weather: {
            type: 'string',
            enum: ['none', 'snow', 'sparkles', 'hearts', 'confetti'],
          },
          sfx: {
            type: 'string',
            enum: ['none', 'whoosh', 'knock', 'alarm', 'pop', 'flash', 'screech', 'laugh', 'ding', 'scratch'],
          },
          comicPopText: {
            type: 'string',
            description: 'Optional short comic burst text like WAIT!!!, KNOCK!, SNOOZE!, WHOA! or empty string',
          },
          leftLabel: {
            type: 'string',
            description: 'Short label for left side of split-screen (or empty string)',
          },
          rightLabel: {
            type: 'string',
            description: 'Short label for right side of split-screen (or empty string)',
          },
          flashbackLabel: {
            type: 'string',
            description: 'Short taped label for flashback scene like freshman year (or empty string)',
          },
          durationSec: {
            type: 'number',
            description: 'Recommended duration in seconds between 2.8 and 6.8',
          },
        },
        required: [
          'title',
          'template',
          'narration',
          'speaker',
          'emotion',
          'camera',
          'weather',
          'sfx',
          'comicPopText',
          'durationSec',
        ],
      },
    },
  },
  required: ['title', 'tagline', 'checklistTitle', 'checklistItems', 'comments', 'scenes'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/generate-story', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(400).json({ error: 'GEMINI_API_KEY is not configured in Secrets.' });
        return;
      }

      const {
        idea = '',
        theme = 'winter-dusk',
        pacing = 'viral',
        sceneCount = 9,
        channelName = "Lily's Teen Tips",
        hostName = 'Lily',
        costarName = 'Maya',
      } = req.body || {};

      const cleanIdea = String(idea).trim().slice(0, 600);
      if (!cleanIdea) {
        res.status(400).json({ error: 'Please enter a story idea first.' });
        return;
      }

      const targetScenes = Math.max(6, Math.min(12, Number(sceneCount) || 9));
      const pacingGuide =
        pacing === 'fast'
          ? 'Ultra-punchy, snappy 3–4 second cuts like a viral TikTok/Shorts hook.'
          : pacing === 'mini'
            ? 'Rich storytelling beats with comedic timing, 4–6 second scenes.'
            : 'Balanced YouTube storytime pacing, high retention 3.5–5.5 second scenes.';

      const systemInstruction = `You are a top viral 2D animated storytime director & comedy writer (think relatable high-energy animated teen/lifestyle storytelling with cold-open hooks, torn-paper split-screen comparisons, notebook checklist intros, cozy bedroom talking-head segments, scrolling phone comments, and retro film-strip flashbacks).

Rules:
1. Write exactly ${targetScenes} scenes that flow as ONE hilarious, cohesive, high-retention episode.
2. Start Scene 1 with an irresistible COLD OPEN action hook (use "bus-chase" or "bus-interior") and dramatic urgency.
3. Include at least ONE "split-screen" comparison scene contrasting ${hostName} (composed/ironic) vs ${costarName} (pure chaos).
4. Include ONE "checklist-intro" title card early (around scene 3 or 4) with a punchy narration line introducing ${channelName}.
5. Include ONE "bedroom-host" talking-head scene and ONE "phone-comments" viewer-comment overlay scene.
6. Include ONE "flashback" scene (with flashbackLabel like "freshman year" or "3 hours earlier") and ONE "bus-driver-pov" or punchline reveal.
7. End with "ending-cta" inviting viewers to comment or watch part 2.
8. Keep narration snappy, spoken naturally, funny, and under 22 words per scene so animated lip-sync and word-by-word captions feel crisp.
9. Theme mood: ${theme}. Pacing: ${pacingGuide}.
10. Host name: ${hostName}. Co-star/sibling/bestie name: ${costarName}. Channel name: ${channelName}.
11. Return ONLY valid JSON matching the requested schema.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Create an engaging animated storytime episode based on this premise:\n"${cleanIdea}"`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: STORY_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'The model returned an empty script. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate episode script.';
      console.error('Story generation error:', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/generate-voice', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(400).json({ error: 'GEMINI_API_KEY is not configured in Secrets.' });
        return;
      }

      const { text = '', speaker = 'host', emotion = 'happy' } = req.body || {};
      const cleanText = String(text).trim().slice(0, 500);
      if (!cleanText) {
        res.status(400).json({ error: 'Narration text is required.' });
        return;
      }

      // Distinct expressive voices matching each character role
      const voiceBySpeaker: Record<string, string> = {
        host: 'Kore',
        sister: 'Zephyr',
        driver: 'Charon',
        narrator: 'Puck',
      };

      const styleByRoleAndEmotion: Record<string, string> = {
        panicked: 'Breathless, panicked, comedic urgency, yelling slightly',
        shocked: 'Wide-eyed disbelief, dramatic gasping tone, expressive',
        sleepy: 'Groggy, half-asleep, slow yawning cadence',
        smug: 'Confident, playful, slightly sarcastic smirk in voice',
        laughing: 'Bright, bubbly, chuckling while speaking',
        zen: 'Serene, exaggeratedly calm meditation voice',
        annoyed: 'Deadpan, dry, tired comedy sigh',
        happy: 'Upbeat, friendly, energetic YouTube storytime narrator',
      };

      const voice = voiceBySpeaker[String(speaker)] || 'Kore';
      const emotionStyle = styleByRoleAndEmotion[String(emotion)] || styleByRoleAndEmotion.happy;
      const roleHint =
        speaker === 'sister'
          ? 'Younger sister, energetic and chaotic. '
          : speaker === 'driver'
            ? 'Dry, weary school bus driver with deadpan timing. '
            : 'Relatable animated storytime host. ';

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanText,
            annotations: [
              {
                type: 'speech_metadata',
                style: `${roleHint}${emotionStyle}`,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'Voice generator returned no audio data.' });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        voice,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate voiceover.';
      console.error('Voice generation error:', message);
      res.status(500).json({ error: message });
    }
  });

  // Vite middleware in dev; static dist serving in production
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist'));
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StoryFrame Studio running on http://localhost:${PORT}`);
  });
}

startServer();
