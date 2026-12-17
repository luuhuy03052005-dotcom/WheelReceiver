import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { createWebsiteServer } from './index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, '..');

const { app, server } = createWebsiteServer({
  distDir: '__skip__',
  installNotFoundHandler: false
});
const vite = await createViteServer({
  root: rootDir,
  server: { middlewareMode: true },
  appType: 'spa'
});

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    res.status(404).json({ error: 'Endpoint không tồn tại.' });
    return;
  }
  next();
});
app.use(vite.middlewares);

const port = Number(process.env.PORT || 5173);
server.listen(port, '127.0.0.1', () => {
  console.log(`[website-dev] http://127.0.0.1:${port}`);
});
