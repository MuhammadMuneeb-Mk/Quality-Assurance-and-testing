import { randomUUID } from 'crypto';
import { VehicleRepository } from '../repositories/vehicleRepository';
import {
  CreateVehicleInput,
  DashboardStats,
  UpdateVehicleInput,
  Vehicle,
  VehicleQueryFilters,
} from '../types';
import { ValidationError } from './validation';

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class VehicleService {
  constructor(private readonly repository: VehicleRepository) {}

  listVehicles(filters: VehicleQueryFilters): Vehicle[] {
    return this.repository.findAll(filters);
  }

  getVehicleById(id: string): Vehicle {
    const vehicle = this.repository.findById(id);
    if (!vehicle) {
      throw new NotFoundError(`Vehicle with id "${id}" was not found.`);
    }
    return vehicle;
  }

  createVehicle(input: CreateVehicleInput): Vehicle {
    const existing = this.repository.findByRegistrationNumber(input.registrationNumber);
    if (existing) {
      throw new ValidationError(
        `A vehicle with registrationNumber "${input.registrationNumber}" already exists.`,
      );
    }

    const now = new Date().toISOString();
    const vehicle: Vehicle = {
      id: randomUUID(),
      name: input.name,
      registrationNumber: input.registrationNumber,
      vehicleType: input.vehicleType,
      assignedDriver: input.assignedDriver ?? null,
      status: input.status ?? 'Available',
      lastUpdated: now,
    };

    return this.repository.create(vehicle);
  }

  updateVehicle(id: string, input: UpdateVehicleInput): Vehicle {
    const existing = this.getVehicleById(id);

    if (input.registrationNumber && input.registrationNumber !== existing.registrationNumber) {
      const conflict = this.repository.findByRegistrationNumber(input.registrationNumber);
      if (conflict) {
        throw new ValidationError(
          `A vehicle with registrationNumber "${input.registrationNumber}" already exists.`,
        );
      }
    }

    const updated: Vehicle = {
      ...existing,
      ...input,
      lastUpdated: new Date().toISOString(),
    };

    return this.repository.update(id, updated);
  }

  deleteVehicle(id: string): void {
    const deleted = this.repository.delete(id);
    if (!deleted) {
      throw new NotFoundError(`Vehicle with id "${id}" was not found.`);
    }
  }

  getDashboardStats(): DashboardStats {
    return this.repository.getStats();
  }
}
