import { VEHICLE_STATUSES, type VehicleStatus } from '../types/vehicle';

interface ToolbarProps {
  search: string;
  status: VehicleStatus | '';
  onSearchChange: (value: string) => void;
  onStatusChange: (value: VehicleStatus | '') => void;
  onAddClick: () => void;
}

export function Toolbar({ search, status, onSearchChange, onStatusChange, onAddClick }: ToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row">
        <input
          data-testid="search-input"
          type="text"
          placeholder="Search by name, registration, or driver..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none sm:max-w-sm"
        />
        <select
          data-testid="status-filter"
          value={status}
          onChange={(e) => onStatusChange(e.target.value as VehicleStatus | '')}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          {VEHICLE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <button
        data-testid="add-vehicle-button"
        onClick={onAddClick}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        + Add Vehicle
      </button>
    </div>
  );
}
