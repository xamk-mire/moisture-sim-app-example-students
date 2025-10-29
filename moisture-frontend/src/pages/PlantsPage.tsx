import { useEffect, useState } from 'react';
import { API } from '../lib/api.base';
import type { Plant } from '../lib/types';
import PlantCard from '../components/PlantCard';
import { PlantCreateForm } from '../components/PlantCreateForm';

export default function PlantsPage() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError(null);
        setPlants(await API.listPlants());
      } catch (e: any) {
        setError(e.message || 'Error when fetching data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="mx-auto max-w-6xl p-4">
      <h1 className="text-2xl font-bold mb-4">Plants</h1>

      <div className="mb-6">
        <PlantCreateForm onCreated={(p) => setPlants((prev) => [p, ...prev])} />
      </div>

      {loading && <div className="alert alert-info">Loading...</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {plants.map((p) => (
          <PlantCard
            key={p.id}
            plant={p}
            onDeleted={(id) =>
              setPlants((prev) => prev.filter((x) => x.id !== id))
            }
            onUpdated={(np) =>
              setPlants((prev) => prev.map((x) => (x.id === np.id ? np : x)))
            }
          />
        ))}
      </div>
    </div>
  );
}
