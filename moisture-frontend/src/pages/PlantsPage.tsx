import { useEffect, useState } from 'react';
import { API } from '../lib/api.base';
import type { Plant } from '../lib/types';
import PlantCard from '../components/PlantCard';
import { useNavigate } from 'react-router-dom';

export default function PlantsPage() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const nav = useNavigate();

  async function load() {
    try {
      setLoading(true);
      setError(null);
      setPlants(await API.listPlants());
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function onToggle(id: number) {
    try {
      const updated = await API.togglePlantWatering(id);
      setPlants((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch (e: any) {
      alert(e.message || String(e));
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-[960px] p-6">
        <header className="mb-4">
          <h1 className="m-0 text-2xl font-bold tracking-tight">Plants</h1>
          <p className="m-0 text-sm text-slate-500">
            Mock mode · will connect to simulator later
          </p>
        </header>

        {loading && <p className="text-sm text-slate-600">Loading…</p>}
        {error && (
          <p className="rounded-lg bg-red-50 p-2 text-red-800">{error}</p>
        )}

        <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]">
          {plants.map((p) => (
            <PlantCard
              key={p.id}
              plant={p}
              onOpen={(id) => nav(`/plants/${id}`)}
              onToggle={onToggle}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
