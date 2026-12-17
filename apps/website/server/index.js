import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { validatePlansPayload } from '../src/release.js';
import { buildGeminiSystemPrompt, matchGuideQuery } from '../src/data/chatbotEngine.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '..');

function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

/**
 * Isolated public API + pre-rendered website Express server.
 * Zero access to Gateway, pairing tokens, LAN IPs, Named Pipes, or Bridge.
 */
export function createWebsiteServer(options = {}) {
  const app = express();
  const dataDir = options.dataDir || path.join(rootDir, 'data');
  const distDir = options.distDir || path.join(rootDir, 'dist');
  const publicOrigin = (options.publicOrigin || process.env.PUBLIC_ORIGIN || '').replace(/\/$/, '');

  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      service: 'wheelreceiver-website',
      timestamp: new Date().toISOString()
    });
  });

  app.get('/api/plans', (_req, res) => {
    try {
      const plansPath = options.plansFile || path.join(dataDir, 'plans.json');
      const data = readJsonFile(plansPath);
      if (!validatePlansPayload(data)) {
        res.status(500).json({ error: 'Dữ liệu gói công khai không hợp lệ.' });
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=60');
      res.json(data);
    } catch {
      res.status(500).json({ error: 'Không đọc được danh sách gói.' });
    }
  });

  app.get('/api/releases/current', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    try {
      const releasePath = options.releaseFile || path.join(dataDir, 'release.json');
      const data = readJsonFile(releasePath);
      if (!data || typeof data !== 'object' || typeof data.status !== 'string') {
        res.status(500).json({ error: 'Dữ liệu phát hành không hợp lệ.' });
        return;
      }
      res.json(data);
    } catch {
      res.status(500).json({ error: 'Không đọc được trạng thái bản phát hành.' });
    }
  });

  app.post('/api/guide-chat', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const gameHint = typeof req.body?.gameHint === 'string' ? req.body.gameHint.trim().slice(0, 64) : '';

    if (!rawMessage || rawMessage.length > 500) {
      res.status(400).json({ error: 'Vui lòng nhập câu hỏi cài đặt (1–500 ký tự).' });
      return;
    }

    const localMatch = matchGuideQuery(rawMessage, gameHint);
    const apiKey = String(options.geminiApiKey ?? process.env.GEMINI_API_KEY ?? '').trim();
    const model = String(options.geminiModel ?? process.env.GEMINI_MODEL ?? 'gemini-2.5-flash').trim();
    const configuredTimeout = Number(
      options.geminiTimeoutMs ?? process.env.GEMINI_TIMEOUT_MS ?? 15000
    );
    const geminiTimeoutMs = Number.isFinite(configuredTimeout)
      ? Math.min(30000, Math.max(3000, Math.round(configuredTimeout)))
      : 15000;
    const fetchFn = options.fetchImpl ?? fetch;

    if (!apiKey) {
      res.json({
        source: 'local',
        model: 'local-guide-v1',
        answer: localMatch.answer,
        suggestedChapterId: localMatch.suggestedChapterId
      });
      return;
    }

    const userText = gameHint
      ? `Game / Chủ đề đang chọn: ${gameHint}\nCâu hỏi của người dùng: ${rawMessage}`
      : rawMessage;

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const upstream = await fetchFn(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        signal: AbortSignal.timeout(geminiTimeoutMs),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildGeminiSystemPrompt() }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userText }]
            }
          ],
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 700
          }
        })
      });

      if (upstream.ok) {
        const payload = await upstream.json();
        const geminiText = payload?.candidates?.[0]?.content?.parts
          ?.map((part) => (typeof part?.text === 'string' ? part.text : ''))
          .join('')
          .trim();

        if (geminiText) {
          res.json({
            source: 'gemini',
            model,
            answer: geminiText,
            suggestedChapterId: localMatch.suggestedChapterId
          });
          return;
        }
      }
    } catch {
      // Fall back transparently to verified local guide answers on timeout or network errors.
    }

    res.json({
      source: 'local',
      model: 'local-fallback',
      answer: localMatch.answer,
      suggestedChapterId: localMatch.suggestedChapterId
    });
  });

  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { index: false }));
    app.get(['/', '/cam-nang', '/cam-nang/'], (req, res) => {
      const isGuidePage = req.path.startsWith('/cam-nang');
      const indexFile = isGuidePage
        ? path.join(distDir, 'cam-nang', 'index.html')
        : path.join(distDir, 'index.html');
      if (!fs.existsSync(indexFile)) {
        res.status(404).send('Chưa build thư mục dist/. Hãy chạy npm run build.');
        return;
      }
      let html = fs.readFileSync(indexFile, 'utf8');
      if (publicOrigin) {
        const canonicalUrl = `${publicOrigin}${isGuidePage ? '/cam-nang/' : '/'}`;
        const canonicalTag = `<link rel="canonical" href="${canonicalUrl}" />\n    <meta property="og:url" content="${canonicalUrl}" />`;
        html = html.replace('<!--canonical-slot-->', canonicalTag);
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=60');
      res.send(html);
    });
  }

  if (options.installNotFoundHandler !== false) {
    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Endpoint không tồn tại.' });
        return;
      }
      res.status(404).send('Không tìm thấy trang.');
    });
  }

  const server = http.createServer(app);
  return { app, server };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  const { server } = createWebsiteServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`[website] Preview server listening on http://127.0.0.1:${port}`);
  });
}
