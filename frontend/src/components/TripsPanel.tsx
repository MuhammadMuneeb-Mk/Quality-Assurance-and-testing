import { useState, useEffect, useCallback } from 'react';
import { tripApi } from '../api/tripApi';
import type { Trip, TripStatus } from '../types/trip';
import { TripFormModal } from './TripFormModal';
import type { TripFormInput } from '../types/trip';
import { PlusIcon, TruckIcon } from './icons';

const STATUS_STYLES: Record<TripStatus, { badge: string; dot: string }> = {
  Planned: { badge: 'bg-blue-50 text-blue-700 ring-blue-600/20', dot: 'bg-blue-500' },
  'In Progress': { badge: 'bg-amber-50 text-amber-700 ring-amber-600/20', dot: 'bg-amber-500' },
  Completed: {
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dot: 'bg-emerald-500',
  },
  Cancelled: { badge: 'bg-slate-50 text-slate-600 ring-slate-500/20', dot: 'bg-slate-400' },
};

function TripStatusBadge({ status }: { status: TripStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${s.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

export function TripsPanel({ refreshSignal }: { refreshSignal?: number }) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadTrips = useCallback(async () => {
    try {
      const data = await tripApi.list();
      setTrips(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrips();
  }, [loadTrips, refreshSignal]);

  const handleCreate = async (input: TripFormInput) => {
    await tripApi.create(input);
    await loadTrips();
  };

  const handleStatusChange = async (trip: Trip, status: TripStatus) => {
    const completedAt = status === 'Completed' ? new Date().toISOString() : null;
    await tripApi.update(trip.id, { status, completedAt });
    await loadTrips();
  };

  const handleDelete = async (trip: Trip) => {
    if (!window.confirm(`Delete trip from ${trip.originCity} to ${trip.destinationCity}?`)) return;
    await tripApi.remove(trip.id);
    await loadTrips();
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Trips</h2>
          <p className="text-xs text-slate-500">
            {trips.length} trip{trips.length !== 1 ? 's' : ''} scheduled
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 hover:shadow-md active:scale-[0.98]"
        >
          <PlusIcon className="h-4 w-4" />
          Add Trip
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-200/60" />
          ))}
        </div>
      ) : trips.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
          <TruckIcon className="h-9 w-9 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">No trips yet</p>
          <p className="text-xs text-slate-400">Click "Add Trip" to schedule your first route.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {trips.map((trip) => (
            <div
              key={trip.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <span>{trip.originCity}</span>
                    <span className="text-slate-400">→</span>
                    <span>{trip.destinationCity}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {trip.vehicleName} · {trip.driverName}
                    {trip.distanceKm ? ` · ${trip.distanceKm} km` : ''}
                  </p>
                </div>
                <TripStatusBadge status={trip.status} />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">
                  Scheduled {new Date(trip.scheduledAt).toLocaleString()}
                  {trip.completedAt && (
                    <> · Completed {new Date(trip.completedAt).toLocaleDateString()}</>
                  )}
                </span>
                <div className="flex items-center gap-2">
                  {trip.status !== 'Completed' && trip.status !== 'Cancelled' && (
                    <select
                      value={trip.status}
                      onChange={(e) => handleStatusChange(trip, e.target.value as TripStatus)}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    >
                      <option value="Planned">Planned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  )}
                  <button
                    onClick={() => handleDelete(trip)}
                    className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <TripFormModal onClose={() => setModalOpen(false)} onSubmit={handleCreate} />
      )}
    </div>
  );
}
