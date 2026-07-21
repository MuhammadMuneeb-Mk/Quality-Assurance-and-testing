import { randomUUID } from 'crypto';
import { TripRepository } from '../repositories/tripRepository';
import { VehicleRepository } from '../repositories/vehicleRepository';
import { CreateTripInput, Trip, TripStatus, UpdateTripInput } from '../types';
import { ValidationError } from './validation';

export class TripNotFoundError extends Error {
  constructor(id: string) {
    super(`Trip with id "${id}" was not found.`);
    this.name = 'TripNotFoundError';
  }
}

export class TripService {
  constructor(
    private readonly repository: TripRepository,
    private readonly vehicleRepo: VehicleRepository,
  ) {}

  listTrips(): Trip[] {
    return this.repository.findAll();
  }

  getTripById(id: string): Trip {
    const trip = this.repository.findById(id);
    if (!trip) throw new TripNotFoundError(id);
    return trip;
  }

  createTrip(input: CreateTripInput): Trip {
    const vehicle = this.vehicleRepo.findById(input.vehicleId);
    if (!vehicle) {
      throw new ValidationError(`Vehicle with id "${input.vehicleId}" does not exist.`);
    }

    return this.repository.create({
      id: randomUUID(),
      vehicleId: input.vehicleId,
      driverName: input.driverName.trim(),
      originCity: input.originCity.trim(),
      destinationCity: input.destinationCity.trim(),
      distanceKm: input.distanceKm ?? null,
      status: (input.status ?? 'Planned') as TripStatus,
      scheduledAt: input.scheduledAt,
      createdAt: new Date().toISOString(),
    });
  }

  updateTrip(id: string, input: UpdateTripInput): Trip {
    this.getTripById(id);
    const updated = this.repository.update(id, input);
    if (!updated) throw new TripNotFoundError(id);
    return updated;
  }

  deleteTrip(id: string): void {
    const deleted = this.repository.delete(id);
    if (!deleted) throw new TripNotFoundError(id);
  }
}
