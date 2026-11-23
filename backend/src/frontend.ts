import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import express from 'express';
import { INestApplication } from '@nestjs/common';

export function configureFrontend(app: INestApplication): void {
  if (process.env.SERVE_FRONTEND !== 'true') return;
  // Independent of cwd (Render starts at the repository root).
  const root = resolve(__dirname, '../../frontend/dist');
  if (!existsSync(resolve(root, 'index.html'))) throw new Error('Build frontend before enabling SERVE_FRONTEND');
  const staticFiles = express.static(root, { index: false, dotfiles: 'deny' });
  app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Never turn an API error into an HTML response.
    if (req.path === '/api' || req.path.startsWith('/api/')) return next();
    if (!['GET', 'HEAD'].includes(req.method)) return next();
    staticFiles(req, res, (error) => {
      if (error) return next(error);
      if (!req.accepts('html') || /\.[^/]+$/.test(req.path)) return res.sendStatus(404);
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(resolve(root, 'index.html'));
    });
  });
}
