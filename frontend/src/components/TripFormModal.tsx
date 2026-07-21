import { useState, useEffect, type FormEvent } from 'react';
import { TRIP_STATUSES, type TripFormInput } from '../types/trip';
import type { Vehicle } from '../types/vehicle';
import { vehicleApi } from '../api/vehicleApi';
import { aiApi, type RouteEstimate } from '../api/aiApi';
import { PlusIcon, XIcon } from './icons';

interface TripFormModalProps {
  onClose: () => void;
  onSubmit: (input: TripFormInput) => Promise<void>;
}

const fieldClass =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';
const labelClass = 'flex flex-col gap-1.5 text-sm font-medium text-slate-700';

export function TripFormModal({ onClose, onSubmit }: TripFormModalProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [form, setForm] = useState<TripFormInput>({
    vehicleId: '',
    driverName: '',
    originCity: '',
    destinationCity: '',
    distanceKm: null,
    status: 'Planned',
    scheduledAt: new Date(Date.now() + 3600_000).toISOString().slice(0, 16),
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [estimate, setEstimate] = useState<RouteEstimate | null>(null);
  const [estimating, setEstimating] = useState(false);

  useEffect(() => {
    vehicleApi.list().then(setVehicles).catch(() => {});
  }, []);

  const selectedVehicle = vehicles.find((v) => v.id === form.vehicleId);

  const handleEstimate = async () => {
    if (!form.originCity || !form.destinationCity || !form.vehicleId) return;
    setEstimating(true);
    setEstimate(null);
    try {
      const result = await aiApi.routeEstimate(
        form.originCity,
        form.destinationCity,
        selectedVehicle?.vehicleType ?? 'Truck',
        form.distanceKm ?? null,
      );
      setEstimate(result);
    } catch {
      // ignore — user will see the button re-enabled
    } finally {
      setEstimating(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.vehicleId) { setError('Please select a vehicle.'); return; }
    if (!form.driverName.trim()) { setError('Driver name is required.'); return; }
    if (!form.originCity.trim() || !form.destinationCity.trim()) {
      setError('Origin and destination are required.');
      return;
    }
    if (!form.scheduledAt) { setError('Scheduled date/time is required.'); return; }

    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        driverName: form.driverName.trim(),
        originCity: form.originCity.trim(),
        destinationCity: form.destinationCity.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save trip.');
    } finally {
      setSubmitting(false);
    }
  };

  const canEstimate = form.originCity.trim() && form.destinationCity.trim() && form.vehicleId;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="animate-scale-in flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <PlusIcon className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">Schedule Trip</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <XIcon className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
          <label className={labelClass}>
            Vehicle
            <select
              className={fieldClass}
              value={form.vehicleId}
              onChange={(e) => setForm({ ...form, vehicleId: e.target.value })}
            >
              <option value="">Select a vehicle…</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} — {v.registrationNumber} ({v.vehicleType})
                </option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Driver Name
            <input
              className={fieldClass}
              value={form.driverName}
              onChange={(e) => setForm({ ...form, driverName: e.target.value })}
              placeholder="e.g. Ahmed Khan"
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className={labelClass}>
              Origin City
              <input
                className={fieldClass}
                value={form.originCity}
                onChange={(e) => setForm({ ...form, originCity: e.target.value })}
                placeholder="e.g. Karachi"
              />
            </label>
            <label className={labelClass}>
              Destination City
              <input
                className={fieldClass}
                value={form.destinationCity}
                onChange={(e) => setForm({ ...form, destinationCity: e.target.value })}
                placeholder="e.g. Lahore"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className={labelClass}>
              Distance (km)
              <input
                className={fieldClass}
                type="number"
                min="0"
                value={form.distanceKm ?? ''}
                placeholder="Optional"
                onChange={(e) =>
                  setForm({ ...form, distanceKm: e.target.value ? Number(e.target.value) : null })
                }
              />
            </label>
            <label className={labelClass}>
              Status
              <select
                className={fieldClass}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as typeof form.status })}
              >
                {TRIP_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>

          <label className={labelClass}>
            Scheduled Date &amp; Time
            <input
              className={fieldClass}
              type="datetime-local"
              value={form.scheduledAt}
              onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
            />
          </label>

          {/* AI Route Estimate */}
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-indigo-700">✨ AI Route Estimate</p>
                {!estimate && !estimating && (
                  <p className="mt-0.5 text-[11px] text-indigo-500">
                    Fill origin, destination &amp; vehicle, then click Get ETA
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleEstimate}
                disabled={estimating || !canEstimate}
                className="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {estimating ? 'Estimating…' : 'Get ETA'}
              </button>
            </div>
            {estimate && (
              <div className="mt-2 rounded-lg bg-white/70 p-2">
                <p className="text-sm font-semibold text-indigo-900">~{estimate.range}</p>
                <p className="mt-0.5 text-xs text-indigo-700">{estimate.notes}</p>
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
          )}

          <div className="mt-1 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Scheduling…' : 'Schedule Trip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
