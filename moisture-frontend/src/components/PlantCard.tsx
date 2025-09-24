import type { Plant } from '../lib/types';

function StatusBadge({ s }: { s: Plant['device']['status'] }) {
  const map: Record<Plant['device']['status'], string> = {
    ok: 'bg-emerald-50 text-emerald-600',
    fault: 'bg-amber-50 text-amber-600',
    offline: 'bg-red-50 text-red-600',
  };
  return (
    <span
      className={[
        'inline-block rounded-full px-2 py-0.5 text-xs font-medium',
        map[s],
      ].join(' ')}
    >
      {s}
    </span>
  );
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
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-2 flex items-start justify-between">
        <div>
          <h3 className="m-0 text-base font-bold">{plant.name}</h3>
          <p className="m-0 text-xs text-slate-500">
            {plant.species} · {plant.location ?? '—'}
          </p>
        </div>
        <StatusBadge s={d.status} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div>
          Moisture: <strong>{d.moisture.toFixed(1)}%</strong>
        </div>
        <div>
          Battery: <strong>{d.battery}%</strong>
        </div>
        <div>
          Status: <span className="font-mono text-slate-700">{d.status}</span>
        </div>
        <div>
          Watering: <strong>{d.watering ? 'ON' : 'OFF'}</strong>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <button
          className={[
            'inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold text-white shadow-sm transition',
            d.watering
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-blue-600 hover:bg-blue-700',
            'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
          ].join(' ')}
          onClick={() => onToggle(plant.id)}
        >
          {d.watering ? 'Stop watering' : 'Start watering'}
        </button>

        <button
          className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-black focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-700"
          onClick={() => onOpen(plant.id)}
        >
          Open
        </button>
      </div>
    </div>
  );
}
