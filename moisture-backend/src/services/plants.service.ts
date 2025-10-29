import { AddPlantBody, Device, Plant } from '../models/types';
import {
  repoCreatePlant,
  repoDeletePlant,
  repoGetPlant,
  repoListPlants,
  repoToggleWatering,
} from '../repositories/plants.repo';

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

function mapRow(row: any): Plant {
  const device: Device = {
    id: row.device.id,
    status: row.device.status,
    battery: row.device.battery,
    watering: row.device.watering,
    moisture: row.device.moisture,
    created_at: row.device.createdAt.toISOString(),
    updated_at: row.device.updatedAt.toISOString(),
  };
  return {
    id: row.id,
    name: row.name,
    species: row.species,
    location: row.location ?? null,
    notes: row.notes ?? null,
    device,
  };
}

export async function listPlants(): Promise<Plant[]> {
  const rows = await repoListPlants();
  return rows.map(mapRow);
}

export async function getPlant(id: number): Promise<Plant | undefined> {
  const row = await repoGetPlant(id);
  return row ? mapRow(row) : undefined;
}

export async function toggleWateringService(
  id: number
): Promise<Plant | undefined> {
  const row = await repoToggleWatering(id);
  return row ? mapRow(row) : undefined;
}

export async function createPlantService(input: AddPlantBody): Promise<Plant> {
  const row = await repoCreatePlant(input);
  return mapRow(row);
}

export const deletePlantService = async (id: number) =>
  await repoDeletePlant(id);
