import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import pokemonRoutes from './routes/pokemonRoutes';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  const startedAt = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startedAt;
    const result = res.statusCode >= 200 && res.statusCode < 400 ? 'OK' : 'FAILED';
    const query = Object.keys(req.query).length ? ` query=${JSON.stringify(req.query)}` : '';

    console.log(
      `[${result}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)${query}`
    );
  });

  next();
});

mongoose.connect(process.env.MONGO_URI!)
  .then(() => console.log('[DB] MongoDB connected'))
  .catch(err => console.error('[DB] MongoDB connection error:', err));

app.use('/api/pokemon', pokemonRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

export default app;
