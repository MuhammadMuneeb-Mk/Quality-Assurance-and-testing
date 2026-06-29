import { VEHICLE_STATUSES, type VehicleStatus } from '../types/vehicle';
import { PlusIcon, SearchIcon } from './icons';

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
        <div className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            data-testid="search-input"
            type="text"
            placeholder="Search by name, registration, or driver..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <select
          data-testid="status-filter"
          value={status}
          onChange={(e) => onStatusChange(e.target.value as VehicleStatus | '')}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
        className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 active:bg-indigo-800"
      >
        <PlusIcon className="h-4 w-4" />
        Add Vehicle
      </button>
    </div>
  );
}
