import type { VehicleStatus } from '../types/vehicle';

const STYLES: Record<VehicleStatus, string> = {
  Available: 'bg-emerald-100 text-emerald-700',
  'In Service': 'bg-amber-100 text-amber-700',
  'Under Maintenance': 'bg-rose-100 text-rose-700',
};

export function StatusBadge({ status }: { status: VehicleStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STYLES[status]}`}>{status}</span>
  );
}
