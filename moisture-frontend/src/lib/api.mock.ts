import type { Plant, Device } from './types';

const now = () => new Date().toISOString();
const rnd = (a: number, b: number) => +(a + Math.random() * (b - a)).toFixed(1);

let nextPlantId = 4;
let nextDeviceId = 4;

const plants: Plant[] = [
  {
    id: 1,
    name: 'Monstera - Office',
    species: 'monstera',
    location: 'Office',
    device: {
      id: 1,
      status: 'ok',
      battery: 92,
      watering: false,
      moisture: rnd(45, 60),
      created_at: now(),
      updated_at: now(),
    },
  },
  {
    id: 2,
    name: 'Fiddle Leaf Fig',
    species: 'ficus',
    location: 'Living Room',
    device: {
      id: 2,
      status: 'ok',
      battery: 87,
      watering: false,
      moisture: rnd(35, 50),
      created_at: now(),
      updated_at: now(),
    },
  },
  {
    id: 3,
    name: 'Cactus',
    species: 'cactus',
    location: 'Kitchen',
    device: {
      id: 3,
      status: 'ok',
      battery: 96,
      watering: false,
      moisture: rnd(15, 30),
      created_at: now(),
      updated_at: now(),
    },
  },
];

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

export async function listPlants(): Promise<Plant[]> {
  await delay();
  return JSON.parse(JSON.stringify(plants));
}

export async function getPlant(id: number): Promise<Plant> {
  await delay();
  const p = plants.find((x) => x.id === id);
  if (!p) throw new Error('Plant not found');
  return JSON.parse(JSON.stringify(p));
}

export async function togglePlantWatering(plantId: number): Promise<Plant> {
  await delay(200);
  const i = plants.findIndex((p) => p.id === plantId);
  if (i < 0) throw new Error('Plant not found');
  const p = plants[i];
  const device: Device = {
    ...p.device,
    watering: !p.device.watering,
    updated_at: now(),
  };
  plants[i] = { ...p, device };
  return JSON.parse(JSON.stringify(plants[i]));
}

// Example for later: addPlant
export async function addPlant(
  name: string,
  species: string,
  location?: string
): Promise<Plant> {
  await delay(200);
  const plant: Plant = {
    id: nextPlantId++,
    name,
    species,
    location: location ?? null,
    device: {
      id: nextDeviceId++,
      status: 'ok',
      battery: 100,
      watering: false,
      moisture: rnd(40, 60),
      created_at: now(),
      updated_at: now(),
    },
  };
  plants.push(plant);
  return JSON.parse(JSON.stringify(plant));
}
