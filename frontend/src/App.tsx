import { useEffect, useState, useCallback } from 'react';
import { Dashboard } from './components/Dashboard';
import { Toolbar } from './components/Toolbar';
import { VehicleTable } from './components/VehicleTable';
import { VehicleFormModal } from './components/VehicleFormModal';
import { vehicleApi } from './api/vehicleApi';
import { TruckIcon } from './components/icons';
import type { DashboardStats, Vehicle, VehicleFormInput, VehicleStatus } from './types/vehicle';

function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    available: 0,
    inService: 0,
    underMaintenance: 0,
  });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<VehicleStatus | ''>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const loadVehicles = useCallback(async () => {
    try {
      const data = await vehicleApi.list({ search, status });
      setVehicles(data);
      setLoadError(null);
    } catch {
      setLoadError('Failed to load vehicles. Is the backend running?');
    } finally {
      setIsInitialLoad(false);
    }
  }, [search, status]);

  const loadStats = useCallback(async () => {
    try {
      const data = await vehicleApi.stats();
      setStats(data);
    } catch {
      // dashboard stats are non-critical; ignore transient failures
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  useEffect(() => {
    loadStats();
  }, [loadStats, vehicles]);

  const openAddModal = () => {
    setEditingVehicle(null);
    setModalOpen(true);
  };

  const openEditModal = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setModalOpen(true);
  };

  const handleSubmit = async (input: VehicleFormInput) => {
    if (editingVehicle) {
      await vehicleApi.update(editingVehicle.id, input);
    } else {
      await vehicleApi.create(input);
    }
    await loadVehicles();
  };

  const handleDelete = async (vehicle: Vehicle) => {
    const confirmed = window.confirm(`Delete vehicle "${vehicle.name}"?`);
    if (!confirmed) return;
    await vehicleApi.remove(vehicle.id);
    await loadVehicles();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100/60">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
            <TruckIcon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight text-slate-900">
              Fleet Management
            </h1>
            <p className="text-xs text-slate-500">Track vehicles, drivers, and fleet health</p>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        <Dashboard stats={stats} />

        <Toolbar
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onAddClick={openAddModal}
        />

        {loadError && (
          <p
            data-testid="load-error"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600"
          >
            {loadError}
          </p>
        )}

        {isInitialLoad ? (
          <div className="flex flex-col gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-200/60" />
            ))}
          </div>
        ) : (
          <VehicleTable vehicles={vehicles} onEdit={openEditModal} onDelete={handleDelete} />
        )}
      </main>

      {modalOpen && (
        <VehicleFormModal
          vehicle={editingVehicle}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

export default App;
