import { db } from '../db';
import { Trip, TripStatus, UpdateTripInput } from '../types';

interface TripRow {
  id: string;
  vehicleId: string;
  vehicleName: string;
  vehicleType: string;
  driverName: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number | null;
  status: string;
  scheduledAt: string;
  completedAt: string | null;
  createdAt: string;
}

function rowToTrip(row: TripRow): Trip {
  return {
    id: row.id,
    vehicleId: row.vehicleId,
    vehicleName: row.vehicleName ?? '',
    vehicleType: row.vehicleType as Trip['vehicleType'],
    driverName: row.driverName,
    originCity: row.originCity,
    destinationCity: row.destinationCity,
    distanceKm: row.distanceKm,
    status: row.status as TripStatus,
    scheduledAt: row.scheduledAt,
    completedAt: row.completedAt,
    createdAt: row.createdAt,
  };
}

const SELECT_WITH_VEHICLE = `
  SELECT t.*, v.name AS vehicleName, v.vehicleType
  FROM trips t
  LEFT JOIN vehicles v ON t.vehicleId = v.id
`;

export class TripRepository {
  findAll(): Trip[] {
    const rows = db
      .prepare(`${SELECT_WITH_VEHICLE} ORDER BY t.scheduledAt DESC`)
      .all() as TripRow[];
    return rows.map(rowToTrip);
  }

  findById(id: string): Trip | undefined {
    const row = db
      .prepare(`${SELECT_WITH_VEHICLE} WHERE t.id = ?`)
      .get(id) as TripRow | undefined;
    return row ? rowToTrip(row) : undefined;
  }

  create(trip: {
    id: string;
    vehicleId: string;
    driverName: string;
    originCity: string;
    destinationCity: string;
    distanceKm: number | null;
    status: TripStatus;
    scheduledAt: string;
    createdAt: string;
  }): Trip {
    db.prepare(
      `INSERT INTO trips (id, vehicleId, driverName, originCity, destinationCity, distanceKm, status, scheduledAt, completedAt, createdAt)
       VALUES (@id, @vehicleId, @driverName, @originCity, @destinationCity, @distanceKm, @status, @scheduledAt, NULL, @createdAt)`,
    ).run(trip);
    return this.findById(trip.id)!;
  }

  update(id: string, input: UpdateTripInput): Trip | undefined {
    const parts: string[] = [];
    const params: Record<string, unknown> = { targetId: id };

    if (input.status !== undefined) {
      parts.push('status = @status');
      params.status = input.status;
    }
    if (input.completedAt !== undefined) {
      parts.push('completedAt = @completedAt');
      params.completedAt = input.completedAt;
    }
    if (input.driverName !== undefined) {
      parts.push('driverName = @driverName');
      params.driverName = input.driverName;
    }
    if (input.distanceKm !== undefined) {
      parts.push('distanceKm = @distanceKm');
      params.distanceKm = input.distanceKm;
    }

    if (parts.length === 0) return this.findById(id);

    db.prepare(`UPDATE trips SET ${parts.join(', ')} WHERE id = @targetId`).run(params);
    return this.findById(id);
  }

  delete(id: string): boolean {
    const result = db.prepare('DELETE FROM trips WHERE id = ?').run(id);
    return result.changes > 0;
  }
}
