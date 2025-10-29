// import * as mock from './api.mock';
import type { AddPlantBody, Plant } from './types';

const API_BASE = '/api';

export const API = {
  listPlants: listPlants,
  getPlant: getPlant,
  togglePlantWatering: togglePlantWatering,
  addPlant: addPlant,
  deletePlant: deletePlant,
};

async function listPlants(): Promise<Plant[]> {
  const url = `${API_BASE}/plants`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `GET /plants failed (${res.status} ${res.statusText})${
        text ? `: ${text}` : ''
      }`
    );
  }
  return res.json() as Promise<Plant[]>;
}

async function getPlant(id: number): Promise<Plant> {
  const url = `${API_BASE}/plants/${id}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `GET /plants/${id} failed (${res.status} ${res.statusText})${
        text ? `: ${text}` : ''
      }`
    );
  }
  return res.json() as Promise<Plant>;
}

async function togglePlantWatering(id: number): Promise<Plant> {
  const url = `${API_BASE}/plants/${id}/water`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(
      `POST /plants/${id}/water failed (${res.status} ${res.statusText})${
        text ? `: ${text}` : ''
      }`
    );
  }
  return res.json() as Promise<Plant>;
}

async function addPlant(input: AddPlantBody): Promise<Plant> {
  const res = await fetch(`${API_BASE}/plants`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    // Try to surface backend error payload if present
    let msg = `POST /plants failed: ${res.status} ${res.statusText}`;
    try {
      const text = await res.text();
      if (text) msg += ` — ${text}`;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }

  return res.json() as Promise<Plant>;
}

async function deletePlant(id: number): Promise<void> {
  const res = await fetch(`${API_BASE}/plants/${id}/device`, {
    method: 'DELETE',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    // Try to surface backend error payload if present
    let msg = `POST /plants failed: ${res.status} ${res.statusText}`;
    try {
      const text = await res.text();
      if (text) msg += ` — ${text}`;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }

  return;
}
