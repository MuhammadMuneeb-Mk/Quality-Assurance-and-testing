import { NextFunction, Request, Response } from 'express';
import { VehicleService, NotFoundError } from '../services/vehicleService';
import { validateCreateVehicleInput, validateUpdateVehicleInput } from '../services/validation';
import { VEHICLE_STATUSES, VehicleStatus } from '../types';

function isVehicleStatus(value: string): value is VehicleStatus {
  return (VEHICLE_STATUSES as readonly string[]).includes(value);
}

export class VehicleController {
  constructor(private readonly service: VehicleService) {}

  list = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const statusParam = typeof req.query.status === 'string' ? req.query.status : undefined;

      if (statusParam !== undefined && !isVehicleStatus(statusParam)) {
        res.status(400).json({
          error: `Query parameter "status" must be one of: ${VEHICLE_STATUSES.join(', ')}.`,
        });
        return;
      }

      const vehicles = this.service.listVehicles({ search, status: statusParam });
      res.status(200).json(vehicles);
    } catch (error) {
      next(error);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const vehicle = this.service.getVehicleById(req.params.id);
      res.status(200).json(vehicle);
    } catch (error) {
      next(error);
    }
  };

  create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const input = validateCreateVehicleInput(req.body);
      const vehicle = this.service.createVehicle(input);
      res.status(201).json(vehicle);
    } catch (error) {
      next(error);
    }
  };

  update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const input = validateUpdateVehicleInput(req.body);
      const vehicle = this.service.updateVehicle(req.params.id, input);
      res.status(200).json(vehicle);
    } catch (error) {
      next(error);
    }
  };

  remove = (req: Request, res: Response, next: NextFunction): void => {
    try {
      this.service.deleteVehicle(req.params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  stats = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      const dashboardStats = this.service.getDashboardStats();
      res.status(200).json(dashboardStats);
    } catch (error) {
      next(error);
    }
  };
}

export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}
