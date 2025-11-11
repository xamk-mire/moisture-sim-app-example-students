import type { Server as IOServer } from 'socket.io';
import type { PrismaClient, Device, Plant } from '@prisma/client';

/** Public toggle to ensure we never run this in prod by accident */
export const isMockRealtimeEnabled =
  (process.env.MOCK_REALTIME ?? 'false').toLowerCase() === 'true';

export type MockRealtimeOptions = {
  /** Tick frequency for updates */
  intervalMs?: number;
  /** How many devices to touch per tick */
  batchSize?: number;
  /** Probability (0..1) to nudge a device this tick even if selected */
  perDeviceUpdateChance?: number;
  /** Chance to flip watering ON when moisture is low */
  autoWaterOnThreshold?: number; // e.g. 25
  autoWaterOnChance?: number; // e.g. 0.08 (8%)
  /** Chance to flip watering OFF when moisture is high */
  autoWaterOffThreshold?: number; // e.g. 65
  autoWaterOffChance?: number; // e.g. 0.15 (15%)
  /** Fault/offline noise */
  faultChance?: number; // small chance to become fault
  offlineChance?: number; // tiny chance to become offline
  recoverChance?: number; // chance to recover back to ok
};

type MappedDevice = {
  id: number;
  status: 'ok' | 'fault' | 'offline';
  battery: number;
  watering: boolean;
  moisture: number;
  created_at: string;
  updated_at: string;
};

type MappedPlant = {
  id: number;
  name: string;
  species: string;
  location?: string | null;
  notes?: string | null;
  device: MappedDevice | null;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function rndInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandomOffset(total: number, take: number) {
  if (total <= take) return 0;
  return rndInt(0, Math.max(0, total - take));
}

/** Map Prisma row to API shape expected by existing frontend */
function mapRowToApi(row: Plant & { device: Device | null }): MappedPlant {
  return {
    id: row.id,
    name: row.name,
    species: row.species,
    location: row.location ?? null,
    notes: row.notes ?? null,
    device: row.device
      ? {
          id: row.device.id,
          status: row.device.status as MappedDevice['status'],
          battery: row.device.battery,
          watering: row.device.watering,
          moisture: row.device.moisture,
          created_at: row.device.createdAt.toISOString(),
          updated_at: row.device.updatedAt.toISOString(),
        }
      : null,
  };
}

/**
 * Start a background loop that:
 * - randomly selects a small batch of devices,
 * - nudges moisture/battery based on watering,
 * - injects small status noise (fault/offline/recover),
 * - persists updates,
 * - emits "plant-updated" via Socket.IO.
 *
 * Returns a function to stop the loop.
 */
export function startMockRealtime(
  prisma: PrismaClient,
  io: IOServer,
  opts: MockRealtimeOptions = {}
) {
  if (!isMockRealtimeEnabled) {
    console.info('[mockRealtime] Disabled (MOCK_REALTIME != true)');
    return () => void 0;
  }

  const {
    intervalMs = 1500,
    batchSize = 3,
    perDeviceUpdateChance = 0.9,
    autoWaterOnThreshold = 25,
    autoWaterOnChance = 0.08,
    autoWaterOffThreshold = 65,
    autoWaterOffChance = 0.15,
    faultChance = 0.004,
    offlineChance = 0.001,
    recoverChance = 0.08,
  } = opts;

  let timer: NodeJS.Timeout | null = null;
  let stopping = false;

  async function tick() {
    try {
      const total = await prisma.device.count();
      if (total === 0) return;

      const skip = pickRandomOffset(total, batchSize);
      const devices = await prisma.device.findMany({
        skip,
        take: batchSize,
        orderBy: { id: 'asc' },
        include: { plant: true },
      });

      for (const d of devices) {
        if (Math.random() > perDeviceUpdateChance) continue;

        let { moisture, battery, watering, status } = d;

        // Auto-toggle watering based on thresholds (adds a bit of realism)
        if (
          !watering &&
          moisture < autoWaterOnThreshold &&
          Math.random() < autoWaterOnChance
        ) {
          watering = true;
        } else if (
          watering &&
          moisture > autoWaterOffThreshold &&
          Math.random() < autoWaterOffChance
        ) {
          watering = false;
        }

        // Moisture dynamics
        if (watering) {
          moisture += rndInt(2, 5); // watering increases moisture
        } else {
          moisture -= rndInt(0, 2); // evaporation / plant uptake
        }
        moisture = clamp(Number(moisture.toFixed(1)), 0, 100);

        // Battery dynamics
        const baseDrain = Math.random() < 0.5 ? 0 : 1;
        const wateringDrain = watering ? (Math.random() < 0.6 ? 1 : 0) : 0;
        battery = clamp(battery - baseDrain - wateringDrain, 0, 100);

        // Status noise: small chance to fault/offline, recover back to ok sometimes
        if (status === 'ok') {
          if (Math.random() < faultChance) status = 'fault';
          else if (Math.random() < offlineChance) status = 'offline';
        } else {
          if (Math.random() < recoverChance) status = 'ok';
        }

        // Persist + fetch joined plant to emit
        const updated = await prisma.device.update({
          where: { id: d.id },
          data: { moisture, battery, watering, status },
          include: { plant: true },
        });

        if (updated.plant) {
          const payload = mapRowToApi({
            ...updated.plant,
            device: updated,
          });
          io.emit('plant-updated', payload);
        }
      }
    } catch (err) {
      console.error('[mockRealtime] tick error:', err);
    } finally {
      if (!stopping) {
        timer = setTimeout(tick, intervalMs);
      }
    }
  }

  // Kick off loop
  timer = setTimeout(tick, intervalMs);
  console.info(
    `[mockRealtime] Started (interval=${intervalMs}ms, batch=${batchSize})`
  );

  return function stop() {
    stopping = true;
    if (timer) clearTimeout(timer);
    console.info('[mockRealtime] Stopped');
  };
}
