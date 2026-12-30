import { randomUUID } from "node:crypto";
import {
  DISCONNECT_GRACE_MS,
  FREEZE_MS,
  INITIAL_RESERVE_MS,
  MAX_PLAYERS,
  MAX_RESERVE_MS,
  MIN_PLAYERS,
  RESERVE_GAIN_MS,
  START_COUNTDOWN_MS,
} from "@/lib/shared/constants";
import type { GameResult, RejectCode, ResultPlayer, WordAck } from "@/lib/shared/types";
import { isKnownWord } from "@/lib/validation/dictionary";
import {
  isValidWordShape,
  lastLetter,
  normalizeWord,
} from "@/lib/validation/normalize-word";
import { amputationPenalty, collectEffects } from "./effects";
import { rankBonus, scoreWord } from "./scoring";
import {
  addEffect,
  createRoom,
  findWaitingRoom,
  getPlayer,
  getPlayerBySession,
  getRoom,
  getSession,
  linkSession,
  publish,
  type Player,
  type Room,
  unlinkSession,
} from "../rooms/room-store";

const monotonic = (): number => performance.now();

function addNotice(
  room: Room,
  kind: Parameters<typeof addEffect>[1]["kind"],
  message: string,
  tone: Parameters<typeof addEffect>[1]["tone"],
): void {
  addEffect(room, { kind, message, tone });
}

export function joinQueue(sessionId: string, nickname: string, socketId: string): Room {
  const existing = getSession(sessionId);
  if (existing) {
    const room = getRoom(existing.roomId);
    const player = room ? getPlayer(room, existing.playerId) : undefined;
    if (room && player) {
      if (player.graceTimer) {
        clearTimeout(player.graceTimer);
        player.graceTimer = null;
      }
      player.connected = true;
      player.socketId = socketId;
      publish(room);
      return room;
    }
    unlinkSession(sessionId);
  }

  let room = findWaitingRoom();
  if (!room) room = createRoom();

  const player: Player = {
    id: randomUUID(),
    sessionId,
    nickname,
    alive: true,
    connected: true,
    reserveMs: INITIAL_RESERVE_MS,
    score: 0,
    words: 0,
    bonus: null,
    fastStreak: 0,
    lastWord: null,
    outReason: null,
    socketId,
    graceTimer: null,
  };
  room.players.push(player);
  linkSession(sessionId, room.id, player.id);
  syncRoom(room);
  return room;
}

function syncRoom(room: Room): void {
  publish(room);
}

export function startMatch(room: Room): boolean {
  if (room.state === "STARTING") return true;
  if (room.state !== "WAITING") return false;
  if (room.players.length < MIN_PLAYERS || room.players.length > MAX_PLAYERS) return false;
  room.state = "STARTING";
  room.countdownEndsAt = Date.now() + START_COUNTDOWN_MS;
  if (room.countdownTimer) clearTimeout(room.countdownTimer);
  room.countdownTimer = setTimeout(() => {
    room.countdownTimer = null;
    if (room.players.length >= MIN_PLAYERS) {
      startGame(room);
    } else {
      room.state = "WAITING";
      room.countdownEndsAt = null;
      publish(room);
    }
  }, START_COUNTDOWN_MS);
  publish(room);
  return true;
}

export function leaveRoom(room: Room, playerId: string): void {
  const player = getPlayer(room, playerId);
  if (!player) return;
  if (player.graceTimer) clearTimeout(player.graceTimer);
  room.players = room.players.filter((entry) => entry.id !== playerId);
  room.order = room.order.filter((id) => id !== playerId);
  unlinkSession(player.sessionId);
  if (room.state === "PLAYING") {
    if (room.activeId === playerId) advanceAfterLoss(room, player);
    checkFinished(room);
  }
  if (room.players.length < MIN_PLAYERS && room.state === "STARTING") {
    room.state = "WAITING";
    room.countdownEndsAt = null;
    if (room.countdownTimer) {
      clearTimeout(room.countdownTimer);
      room.countdownTimer = null;
    }
  }
  if (room.players.length === 0) {
    room.state = "FINISHED";
  }
  publish(room);
}

export function startGame(room: Room): void {
  if (room.timer) clearTimeout(room.timer);
  room.timer = null;
  room.state = "PLAYING";
  room.countdownEndsAt = null;
  room.order = room.players.map((player) => player.id);
  for (let i = room.order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [room.order[i], room.order[j]] = [room.order[j], room.order[i]];
  }
  for (const player of room.players) {
    player.alive = true;
    player.reserveMs = INITIAL_RESERVE_MS;
    player.score = 0;
    player.words = 0;
    player.bonus = null;
    player.fastStreak = 0;
    player.lastWord = null;
    player.outReason = null;
  }
  room.used.clear();
  room.history = [];
  room.effects = [];
  room.expectedLetter = null;
  room.currentWord = null;
  room.direction = 1;
  room.minLength = 0;
  room.minLengthOwner = null;
  room.fogFor = null;
  room.fogActive = false;
  room.winnerId = null;
  room.eliminated = [];
  room.result = null;
  const firstId = room.order[0];
  room.activeId = firstId;
  beginTurn(room, firstId);
}

function beginTurn(room: Room, playerId: string): void {
  const player = getPlayer(room, playerId);
  if (!player || !player.alive) {
    advance(room, playerId);
    return;
  }
  if (room.minLengthOwner !== playerId) room.minLength = 0;
  room.minLengthOwner = null;
  room.fogActive = room.fogFor === playerId;
  room.fogFor = null;

  if (player.reserveMs <= 0) {
    eliminate(room, player, "ran out of time");
    advance(room, playerId);
    return;
  }

  room.activeId = playerId;
  room.turnVersion += 1;
  room.turnStartedAt = Date.now();
  room.turnStartedMono = monotonic();
  room.turnHasFreeze = player.bonus === "TIME_FREEZE";
  if (room.turnHasFreeze) player.bonus = null;
  room.turnFrozenUntil = room.turnHasFreeze ? room.turnStartedAt + FREEZE_MS : null;

  const allowedMs = player.reserveMs + (room.turnHasFreeze ? FREEZE_MS : 0);
  const version = room.turnVersion;
  const roomId = room.id;
  room.timer = setTimeout(() => handleTimeout(roomId, version), allowedMs);
  publish(room);
}

function billingElapsed(room: Room): number {
  const elapsed = monotonic() - room.turnStartedMono;
  if (room.turnHasFreeze) return Math.max(0, elapsed - FREEZE_MS);
  return Math.max(0, elapsed);
}

function handleTimeout(roomId: string, version: number): void {
  const room = getRoom(roomId);
  if (!room || room.state !== "PLAYING") return;
  if (room.turnVersion !== version) return;
  const playerId = room.activeId;
  if (!playerId) return;
  const player = getPlayer(room, playerId);
  if (!player || !player.alive) return;
  const reserve = player.reserveMs + (room.turnHasFreeze ? FREEZE_MS : 0);
  const wallElapsed = monotonic() - room.turnStartedMono;
  if (wallElapsed + 40 < reserve) {
    const roomRef = room;
    const remaining = reserve - wallElapsed;
    roomRef.timer = setTimeout(() => handleTimeout(roomId, version), remaining);
    return;
  }
  room.timer = null;
  room.activeId = null;
  if (player.bonus === "SHIELD") {
    player.bonus = null;
    addNotice(room, "SHIELD", `${player.nickname} is saved by a shield.`, "bonus");
  } else {
    player.reserveMs = 0;
    eliminate(room, player, "ran out of time");
  }
  advance(room, playerId);
}

function eliminate(room: Room, player: Player, reason: string): void {
  if (!player.alive) return;
  player.alive = false;
  player.bonus = null;
  player.outReason = reason;
  room.eliminated.push(player.id);
  addNotice(room, "ELIMINATION", `${player.nickname} ${reason}.`, "malus");
}

function alivePlayers(room: Room): Player[] {
  return room.players.filter((player) => player.alive);
}

function nextAliveId(room: Room, fromId: string): string | null {
  if (room.order.length === 0) return null;
  const alive = new Set(alivePlayers(room).map((player) => player.id));
  if (alive.size === 0) return null;
  const startIndex = room.order.indexOf(fromId);
  if (startIndex === -1) return alivePlayers(room)[0].id;
  for (let step = 1; step <= room.order.length; step += 1) {
    const index = (startIndex + step * room.direction + room.order.length * step) % room.order.length;
    const candidate = room.order[index];
    if (alive.has(candidate)) return candidate;
  }
  return null;
}

function applyAmputation(room: Room, playerId: string): void {
  const player = getPlayer(room, playerId);
  if (!player) return;
  if (player.bonus === "SHIELD") {
    player.bonus = null;
    addNotice(room, "SHIELD", `${player.nickname} blocks amputation with a shield.`, "bonus");
    return;
  }
  player.reserveMs = Math.max(0, player.reserveMs - amputationPenalty());
  addNotice(room, "AMPUTATION", `${player.nickname} loses 3 seconds.`, "malus");
}

function advanceAfterLoss(room: Room, player: Player): void {
  room.activeId = null;
  if (room.timer) {
    clearTimeout(room.timer);
    room.timer = null;
  }
  advance(room, player.id);
}

function advance(room: Room, fromId: string): void {
  if (room.state !== "PLAYING") return;
  if (alivePlayers(room).length <= 1) {
    finish(room);
    return;
  }
  const nextId = nextAliveId(room, fromId);
  if (!nextId) {
    finish(room);
    return;
  }
  const nextPlayer = getPlayer(room, nextId);
  if (nextPlayer && nextPlayer.reserveMs <= 0) {
    if (nextPlayer.bonus === "SHIELD") {
      nextPlayer.bonus = null;
      addNotice(room, "SHIELD", `${nextPlayer.nickname} survives with a shield.`, "bonus");
    } else {
      eliminate(room, nextPlayer, "ran out of time");
      advance(room, nextId);
      publish(room);
      return;
    }
  }
  beginTurn(room, nextId);
}

function finish(room: Room): void {
  if (room.timer) {
    clearTimeout(room.timer);
    room.timer = null;
  }
  room.state = "FINISHED";
  room.activeId = null;
  room.fogActive = false;
  const winner = alivePlayers(room)[0];
  room.winnerId = winner ? winner.id : null;
  const ranking: string[] = [];
  if (winner) ranking.push(winner.id);
  for (let i = room.eliminated.length - 1; i >= 0; i -= 1) {
    if (!ranking.includes(room.eliminated[i])) ranking.push(room.eliminated[i]);
  }
  const players: ResultPlayer[] = ranking.map((id, index) => {
    const player = getPlayer(room, id);
    const rank = index + 1;
    const score = (player?.score ?? 0) + rankBonus(rank);
    if (player) player.score = score;
    return {
      id,
      nickname: player?.nickname ?? "Player",
      rank,
      score,
      words: player?.words ?? 0,
      lastWord: player?.lastWord ?? null,
      outReason: rank === 1 ? null : (player?.outReason ?? null),
    };
  });
  const result: GameResult = { winnerId: room.winnerId, players, at: Date.now() };
  room.result = result;
  publish(room);
}

export function submitWord(room: Room, playerId: string, raw: string): WordAck {
  if (room.state !== "PLAYING") {
    return reject("NOT_PLAYING", "The match is not running.");
  }
  if (room.activeId !== playerId) {
    return reject("NOT_IN_TURN", "Wait for your turn.");
  }
  const player = getPlayer(room, playerId);
  if (!player || !player.alive) {
    return reject("NOT_IN_TURN", "You are not in the match.");
  }

  const elapsed = billingElapsed(room);
  if (elapsed >= player.reserveMs) {
    if (player.bonus === "SHIELD") {
      player.bonus = null;
      addNotice(room, "SHIELD", `${player.nickname} is saved by a shield.`, "bonus");
    } else {
      player.reserveMs = 0;
      eliminate(room, player, "ran out of time");
    }
    advanceAfterLoss(room, player);
    return reject("NOT_IN_TURN", "Time is up.");
  }

  const word = normalizeWord(raw);
  if (word.length === 0) return reject("EMPTY", "Type a word first.");

  const failure = validate(room, player, word);
  if (failure) {
    if (player.bonus === "SHIELD") {
      player.bonus = null;
      addNotice(room, "SHIELD", `${player.nickname} shrugs off ${word}.`, "bonus");
    } else {
      const detail = (failure.message ?? "word rejected").replace(/\.$/, "");
      eliminate(room, player, `missed the word: ${detail}`);
    }
    advanceAfterLoss(room, player);
    return failure;
  }

  const points = scoreWord(word, elapsed);
  const effects = collectEffects(word, elapsed);

  player.score += points;
  player.words += 1;
  player.lastWord = word;
  player.reserveMs = Math.min(MAX_RESERVE_MS, player.reserveMs - elapsed + RESERVE_GAIN_MS);

  room.used.add(word);
  room.history.unshift({ word, playerId: player.id, nickname: player.nickname, points });
  room.currentWord = word;
  room.expectedLetter = lastLetter(word);
  room.activeId = null;
  room.turnVersion += 1;
  if (room.timer) {
    clearTimeout(room.timer);
    room.timer = null;
  }

  if (effects.reversal) {
    room.direction = room.direction === 1 ? -1 : 1;
    addNotice(room, "REVERSAL", `${player.nickname} reverses the rotation.`, "neutral");
  }
  if (effects.cursedLetter) {
    addNotice(room, "CURSED_LETTER", `${word} ends on a cursed letter.`, "malus");
  }

  const defensiveTriggered = effects.shield || effects.freeze;
  if (defensiveTriggered && player.bonus === null) {
    player.bonus = effects.shield ? "SHIELD" : "TIME_FREEZE";
    addNotice(
      room,
      player.bonus,
      `${player.nickname} earns ${effects.shield ? "a shield" : "a time freeze"}.`,
      "bonus",
    );
  }

  const nextId = nextAliveId(room, player.id);
  if (!nextId) {
    finish(room);
    return { ok: true, word, points };
  }

  if (effects.minLength > 0) {
    room.minLength = Math.max(room.minLength, effects.minLength);
    room.minLengthOwner = nextId;
    addNotice(room, "MIN_LENGTH", "The next word needs at least 5 letters.", "malus");
  }
  if (elapsed < 3_000) {
    player.fastStreak += 1;
    room.fogFor = player.fastStreak >= 3 ? nextId : room.fogFor;
    if (player.fastStreak >= 3) {
      player.fastStreak = 0;
      addNotice(room, "FOG", `${player.nickname} triggers fog on the next turn.`, "malus");
    }
  } else {
    player.fastStreak = 0;
  }
  if (effects.amputation) applyAmputation(room, nextId);

  advanceFrom(room, nextId);
  return { ok: true, word, points };
}

function advanceFrom(room: Room, nextId: string): void {
  const next = getPlayer(room, nextId);
  if (next && next.reserveMs <= 0) {
    if (next.bonus === "SHIELD") {
      next.bonus = null;
      addNotice(room, "SHIELD", `${next.nickname} survives with a shield.`, "bonus");
    } else {
      eliminate(room, next, "ran out of time");
      const following = nextAliveId(room, nextId);
      if (!following) {
        finish(room);
        return;
      }
      advanceFrom(room, following);
      return;
    }
  }
  beginTurn(room, nextId);
}

function validate(room: Room, _player: Player, word: string): WordAck | null {
  if (!isValidWordShape(word)) return reject("INVALID_CHARS", "Use English letters only.");
  if (room.minLength > 0 && word.length < room.minLength) {
    return reject("TOO_SHORT", `The minimum length is ${room.minLength}.`);
  }
  if (room.expectedLetter && word[0] !== room.expectedLetter) {
    return reject("WRONG_LETTER", `The word must start with ${room.expectedLetter}.`);
  }
  if (room.used.has(word)) return reject("ALREADY_USED", `${word} was already played.`);
  if (!isKnownWord(word)) return reject("UNKNOWN_WORD", `${word} is not in the dictionary.`);
  return null;
}

function reject(code: RejectCode, message: string): WordAck {
  return { ok: false, code, message };
}

export function handleDisconnect(room: Room, playerId: string): void {
  const player = getPlayer(room, playerId);
  if (!player || !player.connected) return;
  player.connected = false;
  player.socketId = null;
  if (room.state !== "PLAYING") {
    leaveRoom(room, playerId);
    return;
  }
  publish(room);
  const roomId = room.id;
  const graceTimer = setTimeout(() => {
    const currentRoom = getRoom(roomId);
    if (!currentRoom) return;
    const current = getPlayer(currentRoom, playerId);
    if (!current || current.connected) return;
    if (!current.alive) {
      leaveRoom(currentRoom, playerId);
      return;
    }
    eliminate(currentRoom, current, "was disconnected too long");
    if (currentRoom.state === "PLAYING") {
      if (currentRoom.activeId === playerId) {
        advanceAfterLoss(currentRoom, current);
      } else {
        checkFinished(currentRoom);
        publish(currentRoom);
      }
    }
  }, DISCONNECT_GRACE_MS);
  player.graceTimer = graceTimer;
}

export function reconnect(room: Room, sessionId: string, socketId: string): Player | null {
  const player = getPlayerBySession(room, sessionId);
  if (!player) return null;
  if (player.graceTimer) {
    clearTimeout(player.graceTimer);
    player.graceTimer = null;
  }
  player.connected = true;
  player.socketId = socketId;
  publish(room);
  return player;
}

function checkFinished(room: Room): void {
  if (room.state !== "PLAYING") return;
  if (alivePlayers(room).length <= 1) finish(room);
}

export { createRoom, monotonic };
