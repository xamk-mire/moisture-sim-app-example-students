import { Plant } from '../models/types';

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
