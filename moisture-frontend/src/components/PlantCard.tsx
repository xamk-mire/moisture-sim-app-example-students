import { useState } from 'react';
import type { Plant } from '../lib/types';
import { useToast } from './Toast';
import { API } from '../lib/api.base';
import { Link } from 'react-router-dom';

function StatusBadge(s?: string) {
  if (s === 'ok') return 'badge-success';
  if (s === 'fault') return 'badge-warning';
  return 'badge-neutral';
}

export default function PlantCard({
  plant,
  onDeleted,
  onUpdated,
}: {
  plant: Plant;
  onDeleted: (id: number) => void;
  onUpdated: (p: Plant) => void;
}) {
  const { push } = useToast();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  async function toggleWater() {
    setBusy(true);
    try {
      const upd = await API.togglePlantWatering(plant.id);
      onUpdated(upd);
      push({
        text: upd.device?.watering
          ? 'Watering is turned ON'
          : 'Watering is turned OFF',
        kind: 'success',
      });
    } catch (e: any) {
      push({
        text: e.message || 'Failed to change Watering status',
        kind: 'error',
      });
    } finally {
      setBusy(false);
    }
  }

  async function doDelete() {
    setBusy(true);
    try {
      await API.deletePlant(plant.id);
      onDeleted(plant.id);
      push({ text: 'Plant deleted', kind: 'success' });
    } catch (e: any) {
      push({ text: e.message || 'Plant delete failed', kind: 'error' });
    } finally {
      setBusy(false);
      setOpen(false);
    }
  }

  return (
    <>
      <div className="card bg-base-100 shadow h-full">
        <div className="card-body">
          <div className="flex items-start justify-between gap-2">
            <h3 className="card-title">{plant.name}</h3>
            <div className={`badge ${StatusBadge(plant.device?.status)}`}>
              {plant.device?.status ?? 'no-device'}
            </div>
          </div>
          <p className="text-sm opacity-70">
            {plant.species}
            {plant.location ? ` • ${plant.location}` : ''}
          </p>

          <div className="grid grid-cols-3 gap-2 text-sm mt-2">
            <div className="badge badge-outline">
              Moist {plant.device?.moisture ?? '-'}
            </div>
            <div className="badge badge-outline">
              Batt {plant.device?.battery ?? '-'}
            </div>
            <div
              className={`badge ${
                plant.device?.watering ? 'badge-primary' : 'badge-neutral'
              }`}
            >
              {plant.device?.watering ? 'Watering' : 'Idle'}
            </div>
          </div>

          <div className="card-actions justify-end mt-4">
            <Link to={`/plants/${plant.id}`} className="btn btn-ghost btn-sm">
              Show
            </Link>
            <button
              onClick={toggleWater}
              className={`btn btn-outline btn-sm ${busy ? 'loading' : ''}`}
              disabled={busy || !plant.device}
            >
              {plant.device?.watering ? 'OFF' : 'ON'}
            </button>
            <button
              onClick={() => setOpen(true)}
              className="btn btn-error btn-sm"
              disabled={busy}
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Confirm modal */}
      <dialog
        className={`modal ${open ? 'modal-open' : ''}`}
        onClose={() => setOpen(false)}
      >
        <div className="modal-box">
          <h3 className="font-bold text-lg">Delete the plant?</h3>
          <p className="py-2">
            Action will also delete the device connected to the plant.
          </p>
          <div className="modal-action">
            <button className="btn" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              className={`btn btn-error ${busy ? 'loading' : ''}`}
              onClick={doDelete}
              disabled={busy}
            >
              Delete
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button onClick={() => setOpen(false)}>close</button>
        </form>
      </dialog>
    </>
  );
}
