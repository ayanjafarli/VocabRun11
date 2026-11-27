import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'wordrun-dim' });
});

app.post('/api/evaluate-essay', async (req, res) => {
  try {
    const { essay, topic, lang = 'az' } = req.body as {
      essay?: string;
      topic?: string;
      lang?: 'az' | 'ru';
    };

    if (!essay || typeof essay !== 'string' || essay.trim().length < 20) {
      res.status(400).json({
        error:
          lang === 'ru'
            ? 'Пожалуйста, введите эссе (минимум 20 символов) для анализа.'
            : 'Zəhmət olmasa analiz üçün inşa mətnini daxil edin (minimum 20 simvol).',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          lang === 'ru'
            ? 'GEMINI_API_KEY не настроен на сервере. Проверьте панель Settings > Secrets.'
            : 'GEMINI_API_KEY serverdə konfiqurasiya edilməyib. Settings > Secrets panelini yoxlayın.',
      });
      return;
    }

    const feedbackLanguage =
      lang === 'ru'
        ? 'Russian (Русский язык). Keep English essay snippets in English, but write all explanations, notes, strengths, and recommendations in clear academic Russian.'
        : 'Azerbaijani (Azərbaycan dili). Keep English essay snippets in English, but write all explanations, notes, strengths, and recommendations in clear academic Azerbaijani.';

    const systemInstruction = `You are an official DİM (Dövlət İmtahan Mərkəzi — State Examination Center of Azerbaijan) 11th Grade English Language Entrance & Graduation Exam essay assessor.
Evaluate the student's English essay strictly against the 3 official DİM criteria (10 points each, 30 points total):
1. Lüğət Ehtiyatı / Lexical Resource (0-10): academic range, collocations, precision, avoidance of repetition.
2. Qrammatik Dəqiqlik / Grammatical Range & Accuracy (0-10): complex clauses, tenses, articles, subject-verb agreement, parallelism.
3. Struktur & Əlaqə / Cohesion, Coherence & Task Response (0-10): 4-paragraph structure (intro + thesis, 2 body paragraphs with examples, conclusion), formal linkers, 150-200 word target compliance.

IMPORTANT:
- Return all feedback text in: ${feedbackLanguage}
- In "corrections", provide 2 to 4 specific, actionable improvements where "originalSnippet" is an EXACT substring copied verbatim from the student's essay so the frontend can highlight and apply the replacement directly in the editor.
- Be constructive, accurate, and fair.`;

    const prompt = `Essay Topic: ${topic || 'Argumentative / Opinion Essay (DİM 11th Grade)'}

Student Essay:
"""
${essay.trim()}
"""

Evaluate this essay according to DİM 11th Grade standards.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            totalScore: { type: Type.INTEGER, description: 'Total score out of 30' },
            percentage: { type: Type.INTEGER, description: 'Score percentage 0-100' },
            levelLabel: {
              type: Type.STRING,
              description: 'Short label like Yüksək Nəticə or Orta Səviyyə',
            },
            vocabularyScore: { type: Type.INTEGER, description: '0 to 10' },
            vocabularyNote: { type: Type.STRING },
            grammarScore: { type: Type.INTEGER, description: '0 to 10' },
            grammarNote: { type: Type.STRING },
            cohesionScore: { type: Type.INTEGER, description: '0 to 10' },
            cohesionNote: { type: Type.STRING },
            corrections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  location: { type: Type.STRING },
                  originalSnippet: {
                    type: Type.STRING,
                    description: 'Exact substring from the essay text',
                  },
                  suggestedSnippet: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                },
                required: [
                  'category',
                  'location',
                  'originalSnippet',
                  'suggestedSnippet',
                  'explanation',
                ],
              },
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            nextStepRecommendation: { type: Type.STRING },
          },
          required: [
            'totalScore',
            'percentage',
            'levelLabel',
            'vocabularyScore',
            'vocabularyNote',
            'grammarScore',
            'grammarNote',
            'cohesionScore',
            'cohesionNote',
            'corrections',
            'strengths',
            'nextStepRecommendation',
          ],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown Gemini API error';
    console.error('Essay evaluation error:', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WordRun DİM server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
