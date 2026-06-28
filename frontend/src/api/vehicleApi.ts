import { apiClient } from './client';
import type { DashboardStats, Vehicle, VehicleFormInput, VehicleStatus } from '../types/vehicle';

export interface VehicleQuery {
  search?: string;
  status?: VehicleStatus | '';
}

export const vehicleApi = {
  async list(query: VehicleQuery = {}): Promise<Vehicle[]> {
    const params: Record<string, string> = {};
    if (query.search) params.search = query.search;
    if (query.status) params.status = query.status;
    const { data } = await apiClient.get<Vehicle[]>('/vehicles', { params });
    return data;
  },

  async create(input: VehicleFormInput): Promise<Vehicle> {
    const { data } = await apiClient.post<Vehicle>('/vehicles', input);
    return data;
  },

  async update(id: string, input: Partial<VehicleFormInput>): Promise<Vehicle> {
    const { data } = await apiClient.put<Vehicle>(`/vehicles/${id}`, input);
    return data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/vehicles/${id}`);
  },

  async stats(): Promise<DashboardStats> {
    const { data } = await apiClient.get<DashboardStats>('/dashboard/stats');
    return data;
  },
};
