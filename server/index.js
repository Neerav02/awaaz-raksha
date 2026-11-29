import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const distDir = path.resolve(__dirname, '..', 'dist');

app.disable('x-powered-by');

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'awaaz-raksha',
    aiConfigured: Boolean(process.env.VITE_AI_KEY),
  });
});

app.use(express.static(distDir, { maxAge: '1h', index: false }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Awaaz Raksha listening on http://0.0.0.0:${PORT}`);
});

