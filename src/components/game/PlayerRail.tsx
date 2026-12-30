"use client";

import type { PublicRoomState } from "@/lib/shared/types";

const BONUS_LABEL: Record<string, string> = {
  SHIELD: "Shield",
  TIME_FREEZE: "Time freeze",
};

export function PlayerRail({
  state,
  playerId,
}: {
  state: PublicRoomState;
  playerId: string | null;
}) {
  const ordered = state.turnOrder
    .map((id) => state.players.find((player) => player.id === id))
    .filter((player): player is NonNullable<typeof player> => Boolean(player));
  const list = ordered.length > 0 ? ordered : state.players;

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between px-1">
        <p className="eyebrow">Players</p>
        <p className="text-xs text-ink-soft tabular-nums">
          {state.players.filter((player) => player.alive).length} in
        </p>
      </div>
      <ul className="mt-3 flex flex-col gap-1.5">
        {list.map((player) => {
          const isActive = player.id === state.activePlayerId;
          const isYou = player.id === playerId;
          return (
            <li
              key={player.id}
              className={`rounded-xl border px-3 py-2.5 transition-colors ${
                isActive
                  ? "border-accent bg-accent-soft/60"
                  : player.alive
                    ? "border-transparent"
                    : "border-transparent opacity-50"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`display grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                    isActive ? "bg-accent text-white" : "border border-line bg-paper"
                  }`}
                  aria-hidden="true"
                >
                  {player.nickname.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                    {player.nickname}
                    {isYou ? (
                      <span className="text-[10px] font-medium tracking-wide text-ink-soft uppercase">
                        you
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {!player.alive
                      ? "Eliminated"
                      : isActive
                        ? "Playing now"
                        : player.connected
                          ? "Waiting"
                          : "Reconnecting"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums">
                    {Math.ceil(player.reserveMs / 1000)}s
                  </p>
                  <p className="text-[11px] text-ink-soft tabular-nums">{player.score} pts</p>
                </div>
              </div>
              {player.bonus ? (
                <p className="chip mt-1.5 px-2 py-0.5 text-[11px]">{BONUS_LABEL[player.bonus]}</p>
              ) : null}
              {!player.connected && player.alive ? (
                <p className="mt-1 text-[11px] text-warning">Connection lost</p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
