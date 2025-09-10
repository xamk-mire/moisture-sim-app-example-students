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
      <div className="container">
        <p>Loading…</p>
      </div>
    );
  if (error)
    return (
      <div className="container">
        <p className="alert">{error}</p>
      </div>
    );
  if (!plant)
    return (
      <div className="container">
        <p>Not found.</p>
      </div>
    );

  const d = plant.device;

  return (
    <div className="container">
      <p className="link-back">
        <Link to="/plants">← Back to plants</Link>
      </p>
      <h1 className="header__title">{plant.name}</h1>
      <p className="header__subtitle">
        {plant.species} · {plant.location ?? '—'}
      </p>

      <div className="card section">
        <h3 className="section__title">Device</h3>
        <div className="kv-grid">
          <div>
            ID: <code className="mono">{d.id}</code>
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
            <span className="mono">
              {new Date(d.updated_at).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
