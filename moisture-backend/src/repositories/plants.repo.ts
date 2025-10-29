import { prisma } from '../db/prisma';

export async function repoListPlants() {
  const rows = await prisma.plant.findMany({
    orderBy: { id: 'asc' },
    include: { device: true },
  });
  return rows;
}

export async function repoGetPlant(id: number) {
  return prisma.plant.findUnique({
    where: { id },
    include: { device: true },
  });
}

export async function repoToggleWatering(id: number) {
  return prisma.$transaction(
    async (tx: {
      plant: {
        findUnique: (arg0: {
          where: { id: number };
          include: { device: boolean };
        }) => any;
        update: (arg0: {
          where: { id: number };
          data: { device: { update: { watering: boolean } } };
          include: { device: boolean };
        }) => any;
      };
    }) => {
      const p = await tx.plant.findUnique({
        where: { id },
        include: { device: true },
      });
      if (!p || !p.device) return null;

      const updated = await tx.plant.update({
        where: { id },
        data: { device: { update: { watering: !p.device.watering } } },
        include: { device: true },
      });
      return updated;
    }
  );
}

export async function repoCreatePlant(input: {
  name: string;
  species: string;
  location?: string | null;
  notes?: string | null;
  device?: Partial<{
    status: 'ok' | 'fault' | 'offline';
    battery: number;
    watering: boolean;
    moisture: number;
  }>;
}) {
  const d = input.device ?? {};
  const clamp = (n: number, min: number, max: number) =>
    Math.max(min, Math.min(max, n));

  return prisma.plant.create({
    data: {
      name: input.name,
      species: input.species,
      location: input.location ?? null,
      notes: input.notes ?? null,
      device: {
        create: {
          status: (d.status as any) ?? 'ok',
          battery: clamp(d.battery ?? 100, 0, 100),
          watering: d.watering ?? false,
          moisture: clamp(d.moisture ?? 50, 0, 100),
        },
      },
    },
    include: { device: true },
  });
}

export async function repoDeletePlant(id: number): Promise<boolean> {
  try {
    await prisma.plant.delete({ where: { id } }); // Device row is removed by FK cascade
    return true;
  } catch (e: any) {
    // Prisma throws when record doesn't exist
    if (e.code === 'P2025') return false; // Record to delete does not exist
    throw e;
  }
}
