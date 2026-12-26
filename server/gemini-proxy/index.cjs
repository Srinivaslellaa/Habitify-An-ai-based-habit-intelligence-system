require('dotenv').config({ path: process.env.GEMINI_ENV_FILE || '.env.local' });

const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = Number(process.env.PORT || 5174);
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
const DIST_DIR = path.resolve(__dirname, '../../dist');

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(cors());
app.use(express.json({ limit: '256kb' }));

if (process.env.NODE_ENV === 'production' && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
} else {
  app.get('/', (_req, res) => res.send('Habitify Gemini proxy is running'));
}

app.get('/api/gemini/health', (_req, res) => {
  res.json({ configured: Boolean(process.env.GEMINI_API_KEY), model: MODEL });
});

function getRetryAfterMs(response, payload) {
  const retryAfterHeader = response.headers.get('retry-after');
  if (retryAfterHeader) {
    const seconds = Number(retryAfterHeader);
    if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
    const retryAt = Date.parse(retryAfterHeader);
    if (Number.isFinite(retryAt)) return Math.max(0, retryAt - Date.now());
  }

  const retryIn = payload.match(/retry in\s*(?:(\d+(?:\.\d+)?)h)?\s*(?:(\d+(?:\.\d+)?)m)?\s*(?:(\d+(?:\.\d+)?)s)?/i);
  if (!retryIn) return null;
  return (Number(retryIn[1] || 0) * 3600 + Number(retryIn[2] || 0) * 60 + Number(retryIn[3] || 0)) * 1000;
}

app.post('/api/gemini/generate', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) return res.status(503).json({ error: 'Gemini is not configured on the server.' });
  if (!Array.isArray(req.body?.contents) || req.body.contents.length === 0 || req.body.contents.length > 20) {
    return res.status(400).json({ error: 'A valid Gemini content request (1-20 turns) is required.' });
  }
  const safeBody = {
    contents: req.body.contents,
    generationConfig: {
      temperature: typeof req.body.generationConfig?.temperature === 'number'
        ? Math.min(2, Math.max(0, req.body.generationConfig.temperature))
        : 0.4,
      maxOutputTokens: typeof req.body.generationConfig?.maxOutputTokens === 'number'
        ? Math.min(4096, Math.max(1, Math.round(req.body.generationConfig.maxOutputTokens)))
        : 1024,
      ...(req.body.generationConfig?.responseMimeType === 'application/json'
        ? { responseMimeType: 'application/json' }
        : {}),
    },
  };

  try {
    let response;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify(safeBody),
        }
      );

      if (response.status === 429) {
        const payload = await response.text();
        const dailyQuotaExceeded = /quota exceeded|free_tier_requests|daily quota/i.test(payload);
        const retryAfterMs = getRetryAfterMs(response, payload) || (dailyQuotaExceeded ? 24 * 60 * 60 * 1000 : 60 * 1000);
        return res.status(429).json({
          error: {
            code: dailyQuotaExceeded ? 'DAILY_QUOTA_EXCEEDED' : 'RATE_LIMITED',
            message: dailyQuotaExceeded
              ? 'Gemini free-tier daily quota has been reached. AI requests are paused until it resets.'
              : 'Gemini is receiving too many requests. Please wait before trying again.',
            retryAfterMs,
          },
        });
      }

      if (![502, 503, 504].includes(response.status) || attempt === 2) break;
      await response.text();
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }

    const payload = await response.text();
    res.status(response.status).type('application/json').send(payload);
  } catch (error) {
    console.error('Gemini request failed:', error);
    res.status(502).json({ error: 'Unable to reach Gemini. Please try again.' });
  }
});

if (process.env.NODE_ENV === 'production' && fs.existsSync(DIST_DIR)) {
  app.use((_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => console.log(`Gemini proxy listening on http://localhost:${PORT}`));
