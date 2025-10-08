import { AddPlantBody, Plant } from '../models/types';

const now = () => new Date().toISOString();

// Randomizer metodi, jonka avulla generoidaan esimerkki dataa
const rnd = (a: number, b: number) => +(a + Math.random() * (b - a)).toFixed(1);

let nextPlantId = 4;
let nextDeviceId = 4;

// Lista esimerkki kasveista laitteineen joka toimii väliaikaisena muistivarastona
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

export function listPlants() {
  return plants.map((p) => ({ ...p }));
}

export function getPlant(id: number) {
  return plants.find((p) => p.id === id);
}

export function toggleWatering(id: number) {
  const i = plants.findIndex((p) => p.id === id);
  if (i < 0) return undefined;
  const plant = plants[i];
  const now = new Date().toISOString();
  const updated = {
    ...plant,
    device: {
      ...plant.device,
      watering: !plant.device.watering,
      updated_at: now,
    },
  };
  plants[i] = updated;
  return updated;
}

export function addPlant(input: AddPlantBody): Plant {
  const ts = new Date().toISOString();
  const device = {
    id: nextDeviceId++,
    status: input.device?.status ?? 'ok',
    battery: input.device?.battery
      ? parseFloat(input.device?.battery.toFixed(2))
      : 100,
    watering: input.device?.watering ?? false,
    moisture: input.device?.moisture
      ? parseFloat(input.device?.moisture.toFixed(2))
      : 100,
    created_at: ts,
    updated_at: ts,
  };
  const plant: Plant = {
    id: nextPlantId++,
    name: input.name,
    species: input.species,
    location: input.location ?? null,
    notes: input.notes ?? null,
    device,
  };
  plants.push(plant);
  return plant;
}
