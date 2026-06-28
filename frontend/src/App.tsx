import { useEffect, useState, useCallback } from 'react';
import { Dashboard } from './components/Dashboard';
import { Toolbar } from './components/Toolbar';
import { VehicleTable } from './components/VehicleTable';
import { VehicleFormModal } from './components/VehicleFormModal';
import { vehicleApi } from './api/vehicleApi';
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

  const loadVehicles = useCallback(async () => {
    try {
      const data = await vehicleApi.list({ search, status });
      setVehicles(data);
      setLoadError(null);
    } catch {
      setLoadError('Failed to load vehicles. Is the backend running?');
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
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <h1 className="text-xl font-semibold text-slate-900">Fleet Management</h1>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6">
        <Dashboard stats={stats} />

        <Toolbar
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onAddClick={openAddModal}
        />

        {loadError && (
          <p data-testid="load-error" className="text-sm text-rose-600">
            {loadError}
          </p>
        )}

        <VehicleTable vehicles={vehicles} onEdit={openEditModal} onDelete={handleDelete} />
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
