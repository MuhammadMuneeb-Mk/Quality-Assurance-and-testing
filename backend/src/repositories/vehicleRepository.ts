import { db } from '../db';
import { DashboardStats, Vehicle, VehicleQueryFilters } from '../types';

interface VehicleRow {
  id: string;
  name: string;
  registrationNumber: string;
  vehicleType: string;
  assignedDriver: string | null;
  status: string;
  lastUpdated: string;
}

function rowToVehicle(row: VehicleRow): Vehicle {
  return {
    id: row.id,
    name: row.name,
    registrationNumber: row.registrationNumber,
    vehicleType: row.vehicleType as Vehicle['vehicleType'],
    assignedDriver: row.assignedDriver,
    status: row.status as Vehicle['status'],
    lastUpdated: row.lastUpdated,
  };
}

export class VehicleRepository {
  findAll(filters: VehicleQueryFilters): Vehicle[] {
    let query = 'SELECT * FROM vehicles WHERE 1=1';
    const params: Record<string, string> = {};

    if (filters.status) {
      query += ' AND status = @status';
      params.status = filters.status;
    }

    if (filters.search) {
      query +=
        ' AND (name LIKE @search OR registrationNumber LIKE @search OR assignedDriver LIKE @search)';
      params.search = `%${filters.search}%`;
    }

    query += ' ORDER BY lastUpdated DESC';

    const rows = db.prepare(query).all(params) as VehicleRow[];
    return rows.map(rowToVehicle);
  }

  findById(id: string): Vehicle | undefined {
    const row = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id) as
      | VehicleRow
      | undefined;
    return row ? rowToVehicle(row) : undefined;
  }

  findByRegistrationNumber(registrationNumber: string): Vehicle | undefined {
    const row = db
      .prepare('SELECT * FROM vehicles WHERE registrationNumber = ?')
      .get(registrationNumber) as VehicleRow | undefined;
    return row ? rowToVehicle(row) : undefined;
  }

  create(vehicle: Vehicle): Vehicle {
    db.prepare(
      `INSERT INTO vehicles (id, name, registrationNumber, vehicleType, assignedDriver, status, lastUpdated)
       VALUES (@id, @name, @registrationNumber, @vehicleType, @assignedDriver, @status, @lastUpdated)`,
    ).run(vehicle);
    return vehicle;
  }

  update(id: string, vehicle: Vehicle): Vehicle {
    db.prepare(
      `UPDATE vehicles
       SET name = @name,
           registrationNumber = @registrationNumber,
           vehicleType = @vehicleType,
           assignedDriver = @assignedDriver,
           status = @status,
           lastUpdated = @lastUpdated
       WHERE id = @targetId`,
    ).run({ ...vehicle, targetId: id });
    return vehicle;
  }

  delete(id: string): boolean {
    const result = db.prepare('DELETE FROM vehicles WHERE id = ?').run(id);
    return result.changes > 0;
  }

  getStats(): DashboardStats {
    const total = (db.prepare('SELECT COUNT(*) AS count FROM vehicles').get() as {
      count: number;
    }).count;
    const available = (
      db.prepare("SELECT COUNT(*) AS count FROM vehicles WHERE status = 'Available'").get() as {
        count: number;
      }
    ).count;
    const inService = (
      db.prepare("SELECT COUNT(*) AS count FROM vehicles WHERE status = 'In Service'").get() as {
        count: number;
      }
    ).count;
    const underMaintenance = (
      db
        .prepare("SELECT COUNT(*) AS count FROM vehicles WHERE status = 'Under Maintenance'")
        .get() as { count: number }
    ).count;

    return { total, available, inService, underMaintenance };
  }
}
