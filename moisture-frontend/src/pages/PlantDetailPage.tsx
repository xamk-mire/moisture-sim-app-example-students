import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { API } from '../lib/api.base';
import type { Plant } from '../lib/types';

export default function PlantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const numericId = id ? parseInt(id, 10) : NaN;

  const [plant, setPlant] = useState<Plant | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (Number.isNaN(numericId)) return;
    let alive = true;
    (async () => {
      try {
        setError(null);
        setLoading(true);
        const p = await API.getPlant(numericId);
        if (alive) setPlant(p);
      } catch (e: any) {
        setError(e.message || String(e));
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [numericId]);

  if (loading)
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <div className="mx-auto max-w-[960px] p-6">
          <p className="text-sm text-slate-600">Loading…</p>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <div className="mx-auto max-w-[960px] p-6">
          <p className="rounded-lg bg-red-50 p-2 text-red-800">{error}</p>
        </div>
      </div>
    );

  if (!plant)
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <div className="mx-auto max-w-[960px] p-6">
          <p className="text-sm text-slate-600">Not found.</p>
        </div>
      </div>
    );

  const d = plant.device;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-[960px] p-6">
        <p className="mb-2 inline-block text-sm text-slate-600 hover:text-slate-800">
          <Link to="/plants">← Back to plants</Link>
        </p>

        <h1 className="m-0 text-2xl font-bold tracking-tight">{plant.name}</h1>
        <p className="m-0 text-sm text-slate-500">
          {plant.species} · {plant.location ?? '—'}
        </p>

        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-2 text-base font-bold">Device</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              ID: <code className="font-mono text-slate-700">{d.id}</code>
            </div>
            <div>
              Status: <strong>{d.status}</strong>
            </div>
            <div>
              Moisture: <strong>{d.moisture.toFixed(1)}%</strong>
            </div>
            <div>
              Battery: <strong>{d.battery}%</strong>
            </div>
            <div>
              Watering: <strong>{d.watering ? 'ON' : 'OFF'}</strong>
            </div>
            <div>
              Updated:{' '}
              <span className="font-mono text-slate-700">
                {new Date(d.updated_at).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
