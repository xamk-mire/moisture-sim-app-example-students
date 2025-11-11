import http from 'http';
import { Server as IOServer } from 'socket.io';
import { createApp } from './app';
import { prisma } from './db/prisma';
import { startMockRealtime } from './realtime/mockRealtime.service';

const app = createApp();

const server = http.createServer(app);
const io = new IOServer(server, { cors: { origin: '*' } });
app.set('io', io);

const stopMock = startMockRealtime(prisma, io, {
  intervalMs: 1500,
  batchSize: 3,
});

const PORT = process.env.PORT ?? 8001;
app.listen(PORT, () => console.log(`API käynnissä portissa ${PORT}`));

process.on('SIGINT', async () => {
  stopMock();
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});
