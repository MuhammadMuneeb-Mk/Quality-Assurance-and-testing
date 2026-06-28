import type { DashboardStats } from '../types/vehicle';
import { StatCard } from './StatCard';

interface DashboardProps {
  stats: DashboardStats;
}

export function Dashboard({ stats }: DashboardProps) {
  return (
    <div data-testid="dashboard" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <StatCard label="Total Vehicles" value={stats.total} accent="text-slate-900" />
      <StatCard label="Available" value={stats.available} accent="text-emerald-600" />
      <StatCard label="In Service" value={stats.inService} accent="text-amber-600" />
      <StatCard label="Under Maintenance" value={stats.underMaintenance} accent="text-rose-600" />
    </div>
  );
}
