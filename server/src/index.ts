import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { initDb, isDbConnected } from './db/index.js';
import profilesRouter from './routes/profiles.js';
import availabilitiesRouter from './routes/availabilities.js';
import icalRouter from './routes/ical.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || (process.env.NODE_ENV === 'production' ? 3000 : 3001);

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/profiles', profilesRouter);
app.use('/api/availabilities', availabilitiesRouter);
app.use('/api/ical', icalRouter);

// Health check endpoint for Dokploy / Docker
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    db: isDbConnected() ? 'connected' : 'degraded',
  });
});

// Serve frontend static build if it exists (in production/Docker)
const possibleClientDistPaths = [
  path.join(__dirname, '../client/dist'),
  path.join(__dirname, '../../client/dist'),
  path.join(process.cwd(), 'client/dist'),
  path.join(process.cwd(), '../client/dist'),
  path.join(process.cwd(), 'dist/client'),
];

let clientDistPath: string | null = null;
for (const p of possibleClientDistPaths) {
  if (fs.existsSync(p) && fs.existsSync(path.join(p, 'index.html'))) {
    clientDistPath = p;
    break;
  }
}

if (clientDistPath) {
  console.log(`[Server] Serving static frontend from: ${clientDistPath}`);
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath!, 'index.html'));
  });
} else {
  console.log('[Server] Running in standalone API mode (no frontend dist found).');
}

// Start server after DB initialization
async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`?? WendCal Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
