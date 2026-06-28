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
