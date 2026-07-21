export const VEHICLE_STATUSES = ['Available', 'In Service', 'Under Maintenance'] as const;

export type VehicleStatus = (typeof VEHICLE_STATUSES)[number];

export const VEHICLE_TYPES = ['Truck', 'Van', 'Car', 'Bus', 'Motorcycle'] as const;

export type VehicleType = (typeof VEHICLE_TYPES)[number];

export interface Vehicle {
  id: string;
  name: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  assignedDriver: string | null;
  status: VehicleStatus;
  lastUpdated: string;
}

export interface CreateVehicleInput {
  name: string;
  registrationNumber: string;
  vehicleType: VehicleType;
  assignedDriver?: string | null;
  status?: VehicleStatus;
}

export interface UpdateVehicleInput {
  name?: string;
  registrationNumber?: string;
  vehicleType?: VehicleType;
  assignedDriver?: string | null;
  status?: VehicleStatus;
}

export interface DashboardStats {
  total: number;
  available: number;
  inService: number;
  underMaintenance: number;
}

export interface VehicleQueryFilters {
  search?: string;
  status?: VehicleStatus;
}

export const TRIP_STATUSES = ['Planned', 'In Progress', 'Completed', 'Cancelled'] as const;
export type TripStatus = (typeof TRIP_STATUSES)[number];

export interface Trip {
  id: string;
  vehicleId: string;
  vehicleName: string;
  vehicleType: VehicleType;
  driverName: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number | null;
  status: TripStatus;
  scheduledAt: string;
  completedAt: string | null;
  createdAt: string;
}

export interface CreateTripInput {
  vehicleId: string;
  driverName: string;
  originCity: string;
  destinationCity: string;
  distanceKm?: number | null;
  status?: TripStatus;
  scheduledAt: string;
}

export interface UpdateTripInput {
  status?: TripStatus;
  completedAt?: string | null;
  driverName?: string;
  distanceKm?: number | null;
}
