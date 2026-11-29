import express from 'express';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import pool from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import standupRoutes from './routes/standupRoutes.js';
import blockerRoutes from './routes/blockerRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(compression());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '256kb' }));
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(500).json({ status: 'degraded', database: 'disconnected' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/standups', standupRoutes);
app.use('/api/blockers', blockerRoutes);

app.listen(PORT, () => {
  console.log(`PulseBoard API running on http://localhost:${PORT}`);
});
