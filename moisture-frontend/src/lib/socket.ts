import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function openSocket(opts?: Parameters<typeof io>[1]) {
  if (!socket) {
    socket = io('/', { path: '/socket.io', ...opts });
  } else if (socket.disconnected) {
    socket.connect();
  }
  return socket;
}

export function closeSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}

export function getSocket(): Socket | null {
  return socket;
}

export function isSocketConnected() {
  return !!socket && socket.connected;
}
