import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import { EVENT_NAMES } from "@/lib/shared/constants";
import type { PublicRoomState, WordAck } from "@/lib/shared/types";
import { joinSchema, submitWordSchema } from "@/lib/socket/schemas";
import {
  getPlayer,
  getRoom,
  getSession,
  publish,
  setIo,
  toPublicState,
} from "../rooms/room-store";
import {
  handleDisconnect,
  joinQueue,
  leaveRoom,
  startMatch,
  submitWord,
} from "../game/engine";

interface SocketData {
  sessionId?: string;
}

export function registerHandlers(server: HttpServer): Server {
  const ioServer = new Server(server, {
    path: "/socket.io",
    cors: { origin: true, credentials: true },
    maxHttpBufferSize: 10_000,
  });
  setIo(ioServer);

  ioServer.on("connection", (socket) => {
    let lastSubmitAt = 0;

    socket.on(EVENT_NAMES.joinQueue, (payload: unknown, ack?: (value: unknown) => void) => {
      const parsed = joinSchema.safeParse(payload);
      if (!parsed.success) {
        ack?.({ ok: false, message: parsed.error.issues[0]?.message ?? "Invalid data." });
        return;
      }
      const { sessionId, nickname } = parsed.data;
      const previous = getSession(sessionId);
      if (previous) {
        const oldRoom = getRoom(previous.roomId);
        if (oldRoom) socket.leave(`room:${oldRoom.id}`);
      }
      const room = joinQueue(sessionId, nickname, socket.id);
      const player = room.players.find((entry) => entry.sessionId === sessionId);
      if (!player) {
        ack?.({ ok: false, message: "Could not join the room." });
        return;
      }
      socket.join(`room:${room.id}`);
      (socket.data as SocketData).sessionId = sessionId;
      ack?.({ ok: true, playerId: player.id, roomId: room.id });
      socket.emit(EVENT_NAMES.roomUpdated, toPublicState(room));
    });

    socket.on(EVENT_NAMES.requestState, (ack?: (value: PublicRoomState | null) => void) => {
      const sessionId = (socket.data as SocketData).sessionId;
      if (!sessionId) {
        ack?.(null);
        return;
      }
      const location = getSession(sessionId);
      const room = location ? getRoom(location.roomId) : undefined;
      ack?.(room ? toPublicState(room) : null);
    });

    socket.on(
      EVENT_NAMES.submitWord,
      (payload: unknown, ack?: (value: WordAck) => void) => {
        const now = Date.now();
        if (now - lastSubmitAt < 120) {
          ack?.({ ok: false, code: "NOT_IN_TURN", message: "Slow down." });
          return;
        }
        lastSubmitAt = now;
        const parsed = submitWordSchema.safeParse(payload);
        if (!parsed.success) {
          ack?.({ ok: false, code: "EMPTY", message: "Invalid input." });
          return;
        }
        const sessionId = (socket.data as SocketData).sessionId;
        if (!sessionId) {
          ack?.({ ok: false, code: "NO_ROOM", message: "Join a match first." });
          return;
        }
        const location = getSession(sessionId);
        const room = location ? getRoom(location.roomId) : undefined;
        if (!room || !location) {
          ack?.({ ok: false, code: "NO_ROOM", message: "Join a match first." });
          return;
        }
        const result = submitWord(room, location.playerId, parsed.data.word);
        publish(room);
        ack?.(result);
      },
    );

    socket.on(EVENT_NAMES.startMatch, (ack?: (value: unknown) => void) => {
      const sessionId = (socket.data as SocketData).sessionId;
      if (!sessionId) {
        ack?.({ ok: false, message: "Join a match first." });
        return;
      }
      const location = getSession(sessionId);
      const room = location ? getRoom(location.roomId) : undefined;
      if (!room || !location) {
        ack?.({ ok: false, message: "Join a match first." });
        return;
      }
      const ok = startMatch(room);
      ack?.({ ok, message: ok ? undefined : "At least two players are needed." });
    });

    socket.on(EVENT_NAMES.leaveRoom, (ack?: (value: unknown) => void) => {
      const sessionId = (socket.data as SocketData).sessionId;
      if (sessionId) {
        const location = getSession(sessionId);
        const room = location ? getRoom(location.roomId) : undefined;
        if (room && location) {
          leaveRoom(room, location.playerId);
          socket.leave(`room:${room.id}`);
        }
        (socket.data as SocketData).sessionId = undefined;
      }
      socket.emit(EVENT_NAMES.queueLeft);
      ack?.({ ok: true });
    });

    socket.on("disconnect", () => {
      const sessionId = (socket.data as SocketData).sessionId;
      if (!sessionId) return;
      const location = getSession(sessionId);
      const room = location ? getRoom(location.roomId) : undefined;
      if (!room || !location) return;
      if (!getPlayer(room, location.playerId)) return;
      handleDisconnect(room, location.playerId);
    });
  });

  return ioServer;
}
