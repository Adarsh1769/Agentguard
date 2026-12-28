import express from 'express';
import cors from 'cors';
import apiRoutes from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export function createApp() {
  const app = express();

  const corsOptions: cors.CorsOptions = {
    origin: true,
    credentials: true,
  };

  app.use(cors(corsOptions));
  app.options('/{*splat}', cors(corsOptions));

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/', (_req, res) => {
    res.json({
      name: 'AgentGuard API',
      description: 'Enterprise AI Agent Governance & Lifecycle Control Plane',
      version: '1.0.0',
      health: '/api/health',
    });
  });

  app.use('/api', apiRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
