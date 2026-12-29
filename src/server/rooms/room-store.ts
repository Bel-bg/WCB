import { randomUUID } from "node:crypto";
import type { Server } from "socket.io";
import {
  EFFECT_FEED_LIMIT,
  EVENT_NAMES,
  FINISHED_ROOM_TTL_MS,
  WAITING_ROOM_TTL_MS,
} from "@/lib/shared/constants";
import type {
  DefensiveBonus,
  EffectNotice,
  GameResult,
  PublicPlayer,
  PublicRoomState,
  RoomState,
  WordEntry,
} from "@/lib/shared/types";

export interface Player {
  id: string;
  sessionId: string;
  nickname: string;
  alive: boolean;
  connected: boolean;
  reserveMs: number;
  score: number;
  words: number;
  bonus: DefensiveBonus | null;
  fastStreak: number;
  lastWord: string | null;
  outReason: string | null;
  socketId: string | null;
  graceTimer: NodeJS.Timeout | null;
}

export interface Room {
  id: string;
  state: RoomState;
  players: Player[];
  order: string[];
  direction: 1 | -1;
  activeId: string | null;
  expectedLetter: string | null;
  currentWord: string | null;
  used: Set<string>;
  history: WordEntry[];
  effects: EffectNotice[];
  minLength: number;
  minLengthOwner: string | null;
  fogFor: string | null;
  fogActive: boolean;
  turnStartedAt: number | null;
  turnStartedMono: number;
  turnFrozenUntil: number | null;
  turnHasFreeze: boolean;
  turnVersion: number;
  timer: NodeJS.Timeout | null;
  countdownEndsAt: number | null;
  countdownTimer: NodeJS.Timeout | null;
  winnerId: string | null;
  eliminated: string[];
  result: GameResult | null;
  createdAt: number;
  updatedAt: number;
}

interface SessionLocation {
  roomId: string;
  playerId: string;
}

const rooms = new Map<string, Room>();
const sessions = new Map<string, SessionLocation>();
let io: Server | null = null;

export function setIo(server: Server): void {
  io = server;
}

export function createRoom(): Room {
  const room: Room = {
    id: randomUUID(),
    state: "WAITING",
    players: [],
    order: [],
    direction: 1,
    activeId: null,
    expectedLetter: null,
    currentWord: null,
    used: new Set<string>(),
    history: [],
    effects: [],
    minLength: 0,
    minLengthOwner: null,
    fogFor: null,
    fogActive: false,
    turnStartedAt: null,
    turnStartedMono: 0,
    turnFrozenUntil: null,
    turnHasFreeze: false,
    turnVersion: 0,
    timer: null,
    countdownEndsAt: null,
    countdownTimer: null,
    winnerId: null,
    eliminated: [],
    result: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  rooms.set(room.id, room);
  return room;
}

export function getRoom(roomId: string): Room | undefined {
  return rooms.get(roomId);
}

export function listRooms(): Room[] {
  return [...rooms.values()];
}

export function findWaitingRoom(): Room | undefined {
  return [...rooms.values()].find(
    (room) =>
      (room.state === "WAITING" || room.state === "STARTING") &&
      room.players.length < 5,
  );
}

export function getSession(sessionId: string): SessionLocation | undefined {
  return sessions.get(sessionId);
}

export function linkSession(sessionId: string, roomId: string, playerId: string): void {
  sessions.set(sessionId, { roomId, playerId });
}

export function unlinkSession(sessionId: string): void {
  sessions.delete(sessionId);
}

export function getPlayer(room: Room, playerId: string): Player | undefined {
  return room.players.find((player) => player.id === playerId);
}

export function getPlayerBySession(room: Room, sessionId: string): Player | undefined {
  return room.players.find((player) => player.sessionId === sessionId);
}

export function removeRoom(roomId: string): void {
  const room = rooms.get(roomId);
  if (!room) return;
  if (room.timer) clearTimeout(room.timer);
  if (room.countdownTimer) clearTimeout(room.countdownTimer);
  for (const player of room.players) {
    if (player.graceTimer) clearTimeout(player.graceTimer);
    sessions.delete(player.sessionId);
  }
  rooms.delete(roomId);
}

export function addEffect(room: Room, notice: Omit<EffectNotice, "id" | "at">): void {
  room.effects.unshift({ ...notice, id: randomUUID(), at: Date.now() });
  room.effects = room.effects.slice(0, EFFECT_FEED_LIMIT);
}

export function toPublicPlayer(player: Player): PublicPlayer {
  return {
    id: player.id,
    nickname: player.nickname,
    alive: player.alive,
    connected: player.connected,
    reserveMs: player.reserveMs,
    score: player.score,
    words: player.words,
    bonus: player.bonus,
  };
}

export function toPublicState(room: Room): PublicRoomState {
  const active = room.activeId ? getPlayer(room, room.activeId) : undefined;
  return {
    roomId: room.id,
    state: room.state,
    players: room.players.map(toPublicPlayer),
    turnOrder: [...room.order],
    activePlayerId: room.activeId,
    expectedLetter: room.expectedLetter,
    currentWord: room.currentWord,
    direction: room.direction,
    minLength: room.minLength,
    fogActive: room.fogActive,
    turnStartedAt: room.turnStartedAt,
    turnFrozenUntil: room.turnFrozenUntil,
    reserveMs: active ? active.reserveMs : 0,
    startCountdownEndsAt: room.countdownEndsAt,
    history: room.history.slice(0, 12),
    effects: room.effects,
    winnerId: room.winnerId,
    result: room.result,
    serverTime: Date.now(),
  };
}

export function publish(room: Room): void {
  room.updatedAt = Date.now();
  if (!io) return;
  io.to(`room:${room.id}`).emit(EVENT_NAMES.roomUpdated, toPublicState(room));
}

export function cleanupRooms(now = Date.now()): void {
  for (const room of [...rooms.values()]) {
    const empty = room.players.every((player) => !player.connected);
    const finishedExpired =
      room.state === "FINISHED" && now - room.updatedAt > FINISHED_ROOM_TTL_MS;
    const waitingExpired =
      room.state === "WAITING" &&
      (empty ? now - room.updatedAt > 30_000 : now - room.createdAt > WAITING_ROOM_TTL_MS);
    if (finishedExpired || waitingExpired) removeRoom(room.id);
  }
}
