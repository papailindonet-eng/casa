import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import authRoutes from './routes/authRoutes.js';
import betRoutes from './routes/betRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { env } from './config/env.js';

export const buildApp = (io) => {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: env.clientUrl }));
  app.use(express.json());
  app.use(morgan('dev'));

  app.use((req, _res, next) => {
    req.io = io;
    next();
  });

  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes);
  app.use('/api', betRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: 'Erro interno.' });
  });

  return app;
};
