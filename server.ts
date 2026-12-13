import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  extractBearerToken,
  isValidMasterToken,
  revokeMasterToken,
  verifyMasterAdminAttempt,
} from './server/masterAuth.ts';
import { synthesizeCharacterSpeech } from './server/ttsService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/master-admin/verify', (req, res) => {
    const ip = req.ip || 'unknown';
    const result = verifyMasterAdminAttempt(ip, req.body?.password);
    res.status(result.status).json(result.body);
  });

  app.get('/api/master-admin/session', (req, res) => {
    const token = extractBearerToken(req.headers.authorization);
    if (!token || !isValidMasterToken(token)) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true });
  });

  app.post('/api/master-admin/logout', (req, res) => {
    const token = extractBearerToken(req.headers.authorization);
    if (token) {
      revokeMasterToken(token);
    }
    res.json({ ok: true });
  });

  // Server-side Text-to-Speech endpoint with locked per-character voices
  app.post('/api/tts', async (req, res) => {
    const result = await synthesizeCharacterSpeech(
      req.body?.text,
      req.body?.character
    );
    res.status(result.status).json(result.body);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output tidak ditemukan.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SMILE server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SMILE server:', err);
  process.exit(1);
});
