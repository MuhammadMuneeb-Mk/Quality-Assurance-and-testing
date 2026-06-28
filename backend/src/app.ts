import express, { Express } from 'express';
import cors from 'cors';
import { vehicleRouter } from './routes/vehicleRoutes';
import { dashboardRouter } from './routes/dashboardRoutes';
import { healthRouter } from './routes/healthRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export function createApp(): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use('/api/vehicles', vehicleRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/health', healthRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
