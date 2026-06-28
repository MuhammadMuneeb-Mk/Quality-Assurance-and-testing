import { useState, type FormEvent } from 'react';
import { VEHICLE_STATUSES, VEHICLE_TYPES, type Vehicle, type VehicleFormInput } from '../types/vehicle';

interface VehicleFormModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  onSubmit: (input: VehicleFormInput) => Promise<void>;
}

export function VehicleFormModal({ vehicle, onClose, onSubmit }: VehicleFormModalProps) {
  const [form, setForm] = useState<VehicleFormInput>({
    name: vehicle?.name ?? '',
    registrationNumber: vehicle?.registrationNumber ?? '',
    vehicleType: vehicle?.vehicleType ?? VEHICLE_TYPES[0],
    assignedDriver: vehicle?.assignedDriver ?? '',
    status: vehicle?.status ?? 'Available',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || !form.registrationNumber.trim()) {
      setError('Name and registration number are required.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({ ...form, assignedDriver: form.assignedDriver?.trim() || null });
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save vehicle.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        data-testid="vehicle-form-modal"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
      >
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          {vehicle ? 'Edit Vehicle' : 'Add Vehicle'}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-sm text-slate-600">
            Vehicle Name
            <input
              data-testid="input-name"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-600">
            Registration Number
            <input
              data-testid="input-registration"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              value={form.registrationNumber}
              onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-600">
            Vehicle Type
            <select
              data-testid="input-type"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              value={form.vehicleType}
              onChange={(e) => setForm({ ...form, vehicleType: e.target.value as typeof form.vehicleType })}
            >
              {VEHICLE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-600">
            Assigned Driver
            <input
              data-testid="input-driver"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              value={form.assignedDriver ?? ''}
              onChange={(e) => setForm({ ...form, assignedDriver: e.target.value })}
              placeholder="Optional"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-slate-600">
            Status
            <select
              data-testid="input-status"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as typeof form.status })}
            >
              {VEHICLE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          {error && (
            <p data-testid="form-error" className="text-sm text-rose-600">
              {error}
            </p>
          )}

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="submit-vehicle-button"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
