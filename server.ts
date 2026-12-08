import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

import authLoginHandler from './api/_handlers/auth/login.js';
import authSessionHandler from './api/_handlers/auth/session.js';
import authLogoutHandler from './api/_handlers/auth/logout.js';
import configuracaoHandler from './api/_handlers/configuracao.js';
import imoveisHandler from './api/_handlers/imoveis.js';
import empreendimentosHandler from './api/_handlers/empreendimentos.js';
import geocodeHandler from './api/_handlers/geocode.js';
import landingpagesHandler from './api/_handlers/landingpages.js';
import leadsHandler from './api/_handlers/leads.js';
import analyticsHandler from './api/_handlers/analytics.js';
import backupsHandler from './api/_handlers/backups.js';
import blobUploadHandler from './api/_handlers/blob/upload.js';
import aiAnalyzeHandler from './api/_handlers/ai/analyze.js';
import aiVideoHandler from './api/_handlers/ai/video.js';
import sitemapHandler from './api/_handlers/sitemap.js';
import robotsHandler from './api/_handlers/robots.js';
import { verifyRequestAdmin } from './api/_lib/auth.js';
import { readLocalUpload, saveLocalUpload } from './api/_lib/storage.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  // API routes (matching Vercel api/*.ts endpoints identically)
  app.all('/api/auth/login', (req, res) => authLoginHandler(req, res));
  app.all('/api/auth/session', (req, res) => authSessionHandler(req, res));
  app.all('/api/auth/logout', (req, res) => authLogoutHandler(req, res));
  app.all('/api/configuracao', (req, res) => configuracaoHandler(req, res));
  app.all('/api/imoveis', (req, res) => imoveisHandler(req, res));
  app.all('/api/empreendimentos', (req, res) => empreendimentosHandler(req, res));
  app.all('/api/geocode', (req, res) => geocodeHandler(req, res));
  app.all('/api/landingpages', (req, res) => landingpagesHandler(req, res));
  app.all('/api/leads', (req, res) => leadsHandler(req, res));
  app.all('/api/analytics', (req, res) => analyticsHandler(req, res));
  app.all('/api/backups', (req, res) => backupsHandler(req, res));
  app.all('/api/blob/upload', (req, res) => blobUploadHandler(req, res));
  app.all('/api/ai/analyze', (req, res) => aiAnalyzeHandler(req, res));
  app.all('/api/ai/video', (req, res) => aiVideoHandler(req, res));
  app.get('/sitemap.xml', (req, res) => sitemapHandler(req, res));
  app.get('/api/sitemap', (req, res) => sitemapHandler(req, res));
  app.get('/robots.txt', (req, res) => robotsHandler(req, res));
  app.get('/api/robots', (req, res) => robotsHandler(req, res));

  // Local dev/preview binary upload fallback when BLOB_READ_WRITE_TOKEN is absent
  app.post(
    '/api/upload/local',
    express.raw({ type: '*/*', limit: '520mb' }),
    async (req, res) => {
      const admin = await verifyRequestAdmin(req.headers.authorization);
      if (!admin) {
        return res.status(401).json({ error: 'Acesso administrativo obrigatório.' });
      }
      const rawName = String(req.headers['x-file-name'] || `upload-${Date.now()}`);
      const decodedName = decodeURIComponent(rawName);
      const buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || '');
      if (buffer.length === 0) {
        return res.status(400).json({ error: 'Arquivo vazio.' });
      }
      const url = saveLocalUpload(decodedName, buffer);
      return res.status(200).json({ url, pathname: decodedName });
    }
  );

  app.get('/api/uploads/:filename', (req, res) => {
    const file = readLocalUpload(req.params.filename);
    if (!file) {
      return res.status(404).send('Arquivo não encontrado.');
    }
    res.setHeader('Content-Type', file.contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(file.buffer);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'Endpoint não encontrado.' });
      }
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        return res.sendFile(indexHtml);
      }
      return res.status(404).send('Build não encontrado.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
