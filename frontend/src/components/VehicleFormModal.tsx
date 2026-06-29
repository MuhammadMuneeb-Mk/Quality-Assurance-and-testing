import { useState, type FormEvent } from 'react';
import { VEHICLE_STATUSES, VEHICLE_TYPES, type Vehicle, type VehicleFormInput } from '../types/vehicle';
import { PlusIcon, PencilIcon, XIcon } from './icons';

interface VehicleFormModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  onSubmit: (input: VehicleFormInput) => Promise<void>;
}

const fieldClass =
  'rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';
const labelClass = 'flex flex-col gap-1.5 text-sm font-medium text-slate-700';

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
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-testid="vehicle-form-modal"
        className="animate-scale-in flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              {vehicle ? <PencilIcon className="h-4.5 w-4.5" /> : <PlusIcon className="h-4.5 w-4.5" />}
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              {vehicle ? 'Edit Vehicle' : 'Add Vehicle'}
            </h2>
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 overflow-y-auto px-6 py-5">
          <label className={labelClass}>
            Vehicle Name
            <input
              data-testid="input-name"
              className={fieldClass}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Delivery Van 4"
            />
          </label>
          <label className={labelClass}>
            Registration Number
            <input
              data-testid="input-registration"
              className={fieldClass}
              value={form.registrationNumber}
              onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              placeholder="e.g. REG-1042"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className={labelClass}>
              Vehicle Type
              <select
                data-testid="input-type"
                className={fieldClass}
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
            <label className={labelClass}>
              Status
              <select
                data-testid="input-status"
                className={fieldClass}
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
          </div>
          <label className={labelClass}>
            Assigned Driver
            <input
              data-testid="input-driver"
              className={fieldClass}
              value={form.assignedDriver ?? ''}
              onChange={(e) => setForm({ ...form, assignedDriver: e.target.value })}
              placeholder="Optional"
            />
          </label>

          {error && (
            <p data-testid="form-error" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
              {error}
            </p>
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
              data-testid="submit-vehicle-button"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
