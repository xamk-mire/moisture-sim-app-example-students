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
    <div className="container">
      <header className="header">
        <h1 className="header__title">Plants</h1>
        <p className="header__subtitle">
          Mock mode · will connect to simulator later
        </p>
      </header>

      {loading && <p>Loading…</p>}
      {error && <p className="alert">{error}</p>}

      <div className="grid">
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
  );
}
