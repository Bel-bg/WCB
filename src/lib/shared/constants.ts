export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;
export const INITIAL_RESERVE_MS = 10_000;
export const RESERVE_GAIN_MS = 10_000;
export const MAX_RESERVE_MS = 50_000;
export const START_COUNTDOWN_MS = 5_000;
export const DISCONNECT_GRACE_MS = 15_000;
export const FREEZE_MS = 3_000;
export const AMPUTATION_MS = 3_000;
export const SHIELD_MIN_LENGTH = 8;
export const MIN_LENGTH_TRIGGER = 9;
export const MIN_LENGTH_REQUIRED = 5;
export const FAST_WORD_MS = 3_000;
export const FREEZE_TRIGGER_MS = 2_000;
export const FOG_STREAK = 3;
export const RARE_LETTERS = "QXZ";
export const MAX_NICKNAME_LENGTH = 16;
export const MIN_NICKNAME_LENGTH = 2;
export const EFFECT_FEED_LIMIT = 6;
export const HISTORY_LIMIT = 40;
export const FINISHED_ROOM_TTL_MS = 120_000;
export const WAITING_ROOM_TTL_MS = 300_000;
export const WORD_MAX_LENGTH = 32;
export const SCORE_BASE = 10;
export const SCORE_LONG_WORD = 2;
export const SCORE_FAST_WORD = 5;
export const SCORE_RARE_LETTER = 5;
export const SCORE_PALINDROME = 5;
export const RANK_BONUS = [30, 15, 5] as const;

export const EVENT_NAMES = {
  joinQueue: "queue:join",
  leaveRoom: "room:leave",
  submitWord: "game:submit-word",
  startMatch: "game:start",
  requestState: "game:request-state",
  reconnect: "player:reconnect",
  roomUpdated: "room:updated",
  queueLeft: "queue:left",
  serverError: "server:error",
} as const;
