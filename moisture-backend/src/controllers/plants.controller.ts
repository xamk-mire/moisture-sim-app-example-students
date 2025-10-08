import { Request, Response } from 'express';
import {
  listPlants,
  getPlant,
  toggleWatering,
  addPlant,
} from '../services/plants.service';
import { AddPlantBody } from '../models/types';

export function getAll(_req: Request, res: Response) {
  res.json(listPlants());
}

export function getOne(req: Request, res: Response) {
  const id = Number(req.params.id);
  const plant = getPlant(id);
  if (!plant) return res.status(404).json({ error: 'Plant not found' });
  res.json(plant);
}

export function toggle(req: Request, res: Response) {
  const id = Number(req.params.id);
  const updated = toggleWatering(id);
  if (!updated) return res.status(404).json({ error: 'Plant not found' });
  res.json(updated);
}

export function createPlant(req: Request, res: Response) {
  const body = req.body as AddPlantBody;
  const plant = addPlant(body);
  if (!plant)
    return res.status(404).json({ error: 'Could not create a new plant' });
  res.json(plant);
}
