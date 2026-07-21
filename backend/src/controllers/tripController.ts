import { NextFunction, Request, Response } from 'express';
import { TripService, TripNotFoundError } from '../services/tripService';
import { ValidationError } from '../services/validation';
import { TRIP_STATUSES, TripStatus } from '../types';

function isTripStatus(v: string): v is TripStatus {
  return (TRIP_STATUSES as readonly string[]).includes(v);
}

export class TripController {
  constructor(private readonly service: TripService) {}

  list = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json(this.service.listTrips());
    } catch (e) {
      next(e);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const body = req.body as Record<string, unknown>;

      if (!body.vehicleId || typeof body.vehicleId !== 'string') {
        res.status(400).json({ error: 'vehicleId is required.' });
        return;
      }
      if (!body.driverName || typeof body.driverName !== 'string') {
        res.status(400).json({ error: 'driverName is required.' });
        return;
      }
      if (!body.originCity || typeof body.originCity !== 'string') {
        res.status(400).json({ error: 'originCity is required.' });
        return;
      }
      if (!body.destinationCity || typeof body.destinationCity !== 'string') {
        res.status(400).json({ error: 'destinationCity is required.' });
        return;
      }
      if (!body.scheduledAt || typeof body.scheduledAt !== 'string') {
        res.status(400).json({ error: 'scheduledAt is required.' });
        return;
      }
      if (
        body.status !== undefined &&
        (typeof body.status !== 'string' || !isTripStatus(body.status))
      ) {
        res.status(400).json({ error: `status must be one of: ${TRIP_STATUSES.join(', ')}.` });
        return;
      }

      const trip = this.service.createTrip({
        vehicleId: body.vehicleId,
        driverName: body.driverName,
        originCity: body.originCity,
        destinationCity: body.destinationCity,
        distanceKm: typeof body.distanceKm === 'number' ? body.distanceKm : null,
        status: body.status as TripStatus | undefined,
        scheduledAt: body.scheduledAt,
      });
      res.status(201).json(trip);
    } catch (e) {
      if (e instanceof ValidationError) {
        res.status(400).json({ error: (e as Error).message });
        return;
      }
      next(e);
    }
  };

  update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const body = req.body as Record<string, unknown>;
      const input: Record<string, unknown> = {};

      if (body.status !== undefined) {
        if (typeof body.status !== 'string' || !isTripStatus(body.status)) {
          res.status(400).json({ error: `status must be one of: ${TRIP_STATUSES.join(', ')}.` });
          return;
        }
        input.status = body.status;
      }
      if (body.completedAt !== undefined) input.completedAt = body.completedAt as string | null;
      if (body.driverName !== undefined) input.driverName = body.driverName as string;
      if (body.distanceKm !== undefined) input.distanceKm = body.distanceKm as number | null;

      const trip = this.service.updateTrip(req.params.id, input);
      res.json(trip);
    } catch (e) {
      if (e instanceof TripNotFoundError) {
        res.status(404).json({ error: (e as Error).message });
        return;
      }
      next(e);
    }
  };

  remove = (req: Request, res: Response, next: NextFunction): void => {
    try {
      this.service.deleteTrip(req.params.id);
      res.status(204).send();
    } catch (e) {
      if (e instanceof TripNotFoundError) {
        res.status(404).json({ error: (e as Error).message });
        return;
      }
      next(e);
    }
  };
}
