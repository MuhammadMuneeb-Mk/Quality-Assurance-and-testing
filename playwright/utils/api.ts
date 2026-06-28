const API_BASE = 'http://localhost:4000/api';

export interface VehiclePayload {
  name: string;
  registrationNumber: string;
  vehicleType: string;
  status?: string;
  assignedDriver?: string | null;
}

export async function deleteVehicleByRegistration(registrationNumber: string): Promise<void> {
  const res = await fetch(`${API_BASE}/vehicles?search=${encodeURIComponent(registrationNumber)}`);
  const vehicles: { id: string; registrationNumber: string }[] = await res.json();
  const match = vehicles.find((v) => v.registrationNumber === registrationNumber);
  if (match) {
    await fetch(`${API_BASE}/vehicles/${match.id}`, { method: 'DELETE' });
  }
}

export function uniqueRegistration(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}
