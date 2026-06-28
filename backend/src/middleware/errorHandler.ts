import { NextFunction, Request, Response } from 'express';
import { ValidationError } from '../services/validation';
import { NotFoundError } from '../services/vehicleService';
import { logger } from '../utils/logger';

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof ValidationError) {
    res.status(400).json({ error: error.message });
    return;
  }

  if (error instanceof NotFoundError) {
    res.status(404).json({ error: error.message });
    return;
  }

  const message = error instanceof Error ? error.message : 'Unknown error';
  logger.error('Unhandled error', { message });
  res.status(500).json({ error: 'Internal server error' });
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ error: `Route "${req.method} ${req.path}" was not found.` });
}
