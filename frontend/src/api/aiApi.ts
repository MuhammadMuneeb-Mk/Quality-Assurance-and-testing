import { apiClient } from './client';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface ChatResponse {
  type: 'text' | 'action';
  message: string;
  action?: {
    type: 'create_vehicle' | 'create_trip';
    data: Record<string, unknown>;
  };
}

export interface RouteEstimate {
  estimatedHours: number;
  range: string;
  notes: string;
}

export const aiApi = {
  async fleetSummary(): Promise<string> {
    const { data } = await apiClient.post<{ summary: string }>('/ai/fleet-summary');
    return data.summary;
  },

  async chat(messages: ChatMessage[]): Promise<ChatResponse> {
    const { data } = await apiClient.post<ChatResponse>('/ai/chat', { messages });
    return data;
  },

  async routeEstimate(
    origin: string,
    destination: string,
    vehicleType: string,
    distanceKm?: number | null,
  ): Promise<RouteEstimate> {
    const { data } = await apiClient.post<RouteEstimate>('/ai/route-estimate', {
      origin,
      destination,
      vehicleType,
      distanceKm,
    });
    return data;
  },
};
