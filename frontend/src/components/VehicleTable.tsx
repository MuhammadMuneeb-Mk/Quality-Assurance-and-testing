import type { Vehicle } from '../types/vehicle';
import { StatusBadge } from './StatusBadge';
import { InboxIcon, PencilIcon, TrashIcon, TruckIcon, UserIcon } from './icons';

interface VehicleTableProps {
  vehicles: Vehicle[];
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
}

function EmptyState() {
  return (
    <div
      data-testid="empty-state"
      className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center"
    >
      <InboxIcon className="h-9 w-9 text-slate-300" />
      <p className="text-sm font-medium text-slate-600">No vehicles found</p>
      <p className="text-xs text-slate-400">Try adjusting your search or filter, or add a new vehicle.</p>
    </div>
  );
}

function VehicleActions({
  vehicle,
  onEdit,
  onDelete,
}: {
  vehicle: Vehicle;
  onEdit: (v: Vehicle) => void;
  onDelete: (v: Vehicle) => void;
}) {
  return (
    <div className="flex gap-2">
      <button
        data-testid="edit-vehicle-button"
        onClick={() => onEdit(vehicle)}
        className="flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
      >
        <PencilIcon className="h-3.5 w-3.5" />
        Edit
      </button>
      <button
        data-testid="delete-vehicle-button"
        onClick={() => onDelete(vehicle)}
        className="flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
      >
        <TrashIcon className="h-3.5 w-3.5" />
        Delete
      </button>
    </div>
  );
}

export function VehicleTable({ vehicles, onEdit, onDelete }: VehicleTableProps) {
  if (vehicles.length === 0) {
    return <EmptyState />;
  }

  return (
    <>
      {/* Mobile: card list */}
      <div className="flex flex-col gap-3 sm:hidden">
        {vehicles.map((vehicle) => (
          <div
            key={vehicle.id}
            data-testid="vehicle-row"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <TruckIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{vehicle.name}</p>
                  <p className="text-xs text-slate-500">{vehicle.registrationNumber}</p>
                </div>
              </div>
              <StatusBadge status={vehicle.status} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>{vehicle.vehicleType}</span>
              <span className="flex items-center gap-1">
                <UserIcon className="h-3.5 w-3.5" />
                {vehicle.assignedDriver ?? 'Unassigned'}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Updated {new Date(vehicle.lastUpdated).toLocaleDateString()}
              </span>
              <VehicleActions vehicle={vehicle} onEdit={onEdit} onDelete={onDelete} />
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm sm:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Vehicle</th>
              <th className="px-4 py-3 font-medium">Registration</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Driver</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Last Updated</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehicles.map((vehicle) => (
              <tr key={vehicle.id} data-testid="vehicle-row" className="transition-colors hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                      <TruckIcon className="h-4 w-4" />
                    </div>
                    <span className="font-medium text-slate-900">{vehicle.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-600">{vehicle.registrationNumber}</td>
                <td className="px-4 py-3 text-slate-600">{vehicle.vehicleType}</td>
                <td className="px-4 py-3 text-slate-600">
                  {vehicle.assignedDriver ? (
                    <span className="flex items-center gap-1.5">
                      <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                      {vehicle.assignedDriver}
                    </span>
                  ) : (
                    <span className="text-slate-400">Unassigned</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={vehicle.status} />
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {new Date(vehicle.lastUpdated).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <VehicleActions vehicle={vehicle} onEdit={onEdit} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
