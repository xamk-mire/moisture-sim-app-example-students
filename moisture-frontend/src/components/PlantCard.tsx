import type { Plant } from '../lib/types';

function StatusBadge({ s }: { s: Plant['device']['status'] }) {
  const map = {
    ok: 'badge--ok',
    fault: 'badge--fault',
    offline: 'badge--offline',
  } as const;
  return <span className={`badge ${map[s]}`}>{s}</span>;
}

export default function PlantCard({
  plant,
  onOpen,
  onToggle,
}: {
  plant: Plant;
  onOpen: (id: number) => void;
  onToggle: (id: number) => void;
}) {
  const d = plant.device;
  return (
    <div className="card">
      <div className="card__row">
        <div>
          <h3 className="card__title">{plant.name}</h3>
          <p className="card__subtitle">
            {plant.species} · {plant.location ?? '—'}
          </p>
        </div>
        <StatusBadge s={d.status} />
      </div>

      <div className="kv-grid">
        <div>
          Moisture: <strong>{d.moisture.toFixed(1)}%</strong>
        </div>
        <div>
          Battery: <strong>{d.battery}%</strong>
        </div>
        <div>
          Status: <span className="mono">{d.status}</span>
        </div>
        <div>
          Watering: <strong>{d.watering ? 'ON' : 'OFF'}</strong>
        </div>
      </div>

      <div className="btn-row">
        <button
          className={`btn ${d.watering ? 'btn--danger' : ''}`}
          onClick={() => onToggle(plant.id)}
        >
          {d.watering ? 'Stop watering' : 'Start watering'}
        </button>
        <button className="btn btn--secondary" onClick={() => onOpen(plant.id)}>
          Open
        </button>
      </div>
    </div>
  );
}
