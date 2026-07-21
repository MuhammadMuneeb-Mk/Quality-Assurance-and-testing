import { apiClient } from './client';
import type { Trip, TripFormInput, TripStatus } from '../types/trip';

export const tripApi = {
  async list(): Promise<Trip[]> {
    const { data } = await apiClient.get<Trip[]>('/trips');
    return data;
  },

  async create(input: TripFormInput): Promise<Trip> {
    const { data } = await apiClient.post<Trip>('/trips', input);
    return data;
  },

  async update(
    id: string,
    input: {
      status?: TripStatus;
      completedAt?: string | null;
      driverName?: string;
      distanceKm?: number | null;
    },
  ): Promise<Trip> {
    const { data } = await apiClient.patch<Trip>(`/trips/${id}`, input);
    return data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/trips/${id}`);
  },
};
