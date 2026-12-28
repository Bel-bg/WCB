import { io, type Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (socket) return socket;
  socket = io({
    autoConnect: false,
    path: "/socket.io",
    reconnection: true,
    reconnectionDelay: 500,
    reconnectionDelayMax: 4_000,
  });
  return socket;
}
