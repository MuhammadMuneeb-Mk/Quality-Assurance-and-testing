import { Router } from 'express';
import { vehicleController } from './vehicleRoutes';

export const dashboardRouter = Router();

dashboardRouter.get('/stats', vehicleController.stats);
