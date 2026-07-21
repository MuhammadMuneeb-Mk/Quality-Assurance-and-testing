export const TRIP_STATUSES = ['Planned', 'In Progress', 'Completed', 'Cancelled'] as const;
export type TripStatus = (typeof TRIP_STATUSES)[number];

export interface Trip {
  id: string;
  vehicleId: string;
  vehicleName: string;
  vehicleType: string;
  driverName: string;
  originCity: string;
  destinationCity: string;
  distanceKm: number | null;
  status: TripStatus;
  scheduledAt: string;
  completedAt: string | null;
  createdAt: string;
}

export interface TripFormInput {
  vehicleId: string;
  driverName: string;
  originCity: string;
  destinationCity: string;
  distanceKm?: number | null;
  status: TripStatus;
  scheduledAt: string;
}
