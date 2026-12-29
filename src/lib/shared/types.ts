export type RoomState = "WAITING" | "STARTING" | "PLAYING" | "FINISHED";

export type DefensiveBonus = "SHIELD" | "TIME_FREEZE";

export type EffectKind =
  | "SHIELD"
  | "TIME_FREEZE"
  | "REVERSAL"
  | "CURSED_LETTER"
  | "MIN_LENGTH"
  | "FOG"
  | "AMPUTATION"
  | "ELIMINATION";

export type EffectTone = "bonus" | "malus" | "neutral";

export interface EffectNotice {
  id: string;
  kind: EffectKind;
  message: string;
  tone: EffectTone;
  at: number;
}

export interface PublicPlayer {
  id: string;
  nickname: string;
  alive: boolean;
  connected: boolean;
  reserveMs: number;
  score: number;
  words: number;
  bonus: DefensiveBonus | null;
}

export interface WordEntry {
  word: string;
  playerId: string;
  nickname: string;
  points: number;
}

export interface PublicRoomState {
  roomId: string;
  state: RoomState;
  players: PublicPlayer[];
  turnOrder: string[];
  activePlayerId: string | null;
  expectedLetter: string | null;
  currentWord: string | null;
  direction: 1 | -1;
  minLength: number;
  fogActive: boolean;
  turnStartedAt: number | null;
  turnFrozenUntil: number | null;
  reserveMs: number;
  startCountdownEndsAt: number | null;
  history: WordEntry[];
  effects: EffectNotice[];
  winnerId: string | null;
  result: GameResult | null;
  serverTime: number;
}

export interface ResultPlayer {
  id: string;
  nickname: string;
  rank: number;
  score: number;
  words: number;
  lastWord: string | null;
  outReason: string | null;
}

export interface GameResult {
  winnerId: string | null;
  players: ResultPlayer[];
  at: number;
}

export type RejectCode =
  | "EMPTY"
  | "INVALID_CHARS"
  | "WRONG_LETTER"
  | "UNKNOWN_WORD"
  | "ALREADY_USED"
  | "TOO_SHORT"
  | "NOT_IN_TURN"
  | "NO_ROOM"
  | "NOT_PLAYING";

export interface WordAck {
  ok: boolean;
  word?: string;
  points?: number;
  code?: RejectCode;
  message?: string;
}

export interface SessionIdentity {
  sessionId: string;
  nickname: string;
}
