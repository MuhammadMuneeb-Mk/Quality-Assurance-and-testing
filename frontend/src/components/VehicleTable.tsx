import type { Vehicle } from '../types/vehicle';
import { StatusBadge } from './StatusBadge';

interface VehicleTableProps {
  vehicles: Vehicle[];
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
}

export function VehicleTable({ vehicles, onEdit, onDelete }: VehicleTableProps) {
  if (vehicles.length === 0) {
    return (
      <p data-testid="empty-state" className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
        No vehicles found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Registration</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Driver</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Last Updated</th>
            <th className="px-4 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id} data-testid="vehicle-row" className="border-t border-slate-100">
              <td className="px-4 py-3 font-medium text-slate-900">{vehicle.name}</td>
              <td className="px-4 py-3 text-slate-600">{vehicle.registrationNumber}</td>
              <td className="px-4 py-3 text-slate-600">{vehicle.vehicleType}</td>
              <td className="px-4 py-3 text-slate-600">{vehicle.assignedDriver ?? '—'}</td>
              <td className="px-4 py-3">
                <StatusBadge status={vehicle.status} />
              </td>
              <td className="px-4 py-3 text-slate-500">
                {new Date(vehicle.lastUpdated).toLocaleString()}
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  <button
                    data-testid="edit-vehicle-button"
                    onClick={() => onEdit(vehicle)}
                    className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    data-testid="delete-vehicle-button"
                    onClick={() => onDelete(vehicle)}
                    className="rounded-lg border border-rose-300 px-3 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
