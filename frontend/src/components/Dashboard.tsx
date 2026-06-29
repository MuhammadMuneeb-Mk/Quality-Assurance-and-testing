import type { DashboardStats } from '../types/vehicle';
import { StatCard } from './StatCard';
import { TruckIcon, CheckCircleIcon, WrenchIcon, AlertIcon } from './icons';

interface DashboardProps {
  stats: DashboardStats;
}

export function Dashboard({ stats }: DashboardProps) {
  return (
    <div data-testid="dashboard" className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      <StatCard label="Total Vehicles" value={stats.total} tone="slate" icon={<TruckIcon />} />
      <StatCard label="Available" value={stats.available} tone="emerald" icon={<CheckCircleIcon />} />
      <StatCard label="In Service" value={stats.inService} tone="amber" icon={<WrenchIcon />} />
      <StatCard
        label="Under Maintenance"
        value={stats.underMaintenance}
        tone="rose"
        icon={<AlertIcon />}
      />
    </div>
  );
}
