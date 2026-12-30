"use client";

import { useEffect, useState } from "react";
import { MIN_PLAYERS, MAX_PLAYERS } from "@/lib/shared/constants";
import type { PublicRoomState } from "@/lib/shared/types";
import { Users, Play } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { Mascot } from "@/components/ui/Mascot";

interface LobbyScreenProps {
  state: PublicRoomState;
  playerId: string | null;
  serverNow: () => number;
  onStart: () => void;
  onLeave: () => void;
}

export function LobbyScreen({ state, playerId, serverNow, onStart, onLeave }: LobbyScreenProps) {
  const ready = state.state === "STARTING";
  const canStart = state.state === "WAITING" && state.players.length >= MIN_PLAYERS;
  const [now, setNow] = useState<number>(() => serverNow());

  useEffect(() => {
    if (!ready) return;
    setNow(serverNow());
    const timer = window.setInterval(() => setNow(serverNow()), 100);
    return () => window.clearInterval(timer);
  }, [ready, serverNow]);

  const seconds =
    ready && state.startCountdownEndsAt
      ? Math.max(0, Math.ceil((state.startCountdownEndsAt - now) / 1000))
      : null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-5 py-4 sm:px-8 sm:py-6">
      <header className="flex items-center justify-between">
        <Logo href="/" />
        <button type="button" onClick={onLeave} className="btn-ghost px-4 py-2 text-sm">
          Leave
        </button>
      </header>

      <section className="flex flex-1 flex-col justify-center py-10">
        <div className="relative">
          <Mascot
            size={92}
            mood={ready ? "happy" : "idle"}
            className="mascot-bob absolute -top-16 right-2 hidden sm:block"
          />
          <span className="chip">
            <span
              className={`h-1.5 w-1.5 rounded-full ${ready ? "bg-accent" : "bg-warning"}`}
              aria-hidden="true"
            />
            {ready ? "Match starting" : "Waiting room"}
          </span>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="display text-4xl font-extrabold sm:text-5xl">
              {ready ? "The chain begins" : "Waiting for players"}
            </h1>
            {seconds !== null ? (
              <p className="display text-5xl font-extrabold text-accent tabular-nums">
                {seconds}
              </p>
            ) : null}
          </div>
        </div>

        <div className="card mt-8 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow flex items-center gap-1.5">
              <Users size={14} aria-hidden="true" />
              Seats
            </p>
            <p className="text-sm text-ink-soft tabular-nums">
              {state.players.length} of {MAX_PLAYERS}
            </p>
          </div>

          <ul className="mt-4 flex flex-col gap-2">
            {state.players.map((player, index) => (
              <li
                key={player.id}
                className={`enter-rise flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                  player.id === playerId ? "border-accent bg-accent-soft/50" : "border-line bg-paper"
                }`}
              >
                <span className="display grid h-9 w-9 place-items-center rounded-full bg-card border border-line text-sm font-bold">
                  {index + 1}
                </span>
                <span className="display flex-1 truncate text-lg font-semibold">
                  {player.nickname}
                </span>
                {player.id === playerId ? (
                  <span className="chip border-transparent bg-card">You</span>
                ) : null}
                <span
                  className={`h-2 w-2 rounded-full ${
                    player.connected ? "bg-success" : "bg-warning"
                  }`}
                  title={player.connected ? "Connected" : "Reconnecting"}
                  aria-label={player.connected ? "Connected" : "Reconnecting"}
                />
              </li>
            ))}
            {Array.from({ length: MAX_PLAYERS - state.players.length }).map((_, index) => (
              <li
                key={`empty-${index}`}
                className="flex items-center gap-3 rounded-xl border border-dashed border-line px-3 py-2.5"
              >
                <span className="display grid h-9 w-9 place-items-center rounded-full border border-dashed border-line text-sm text-ink-faint">
                  {state.players.length + index + 1}
                </span>
                <span className="flex-1 text-sm text-ink-faint">Open seat</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-relaxed text-ink-soft">
            {ready
              ? "Players can still join until the countdown ends. Each player starts with 10 seconds on the clock."
              : canStart
                ? "Everyone is here. Start the match when you are ready."
                : "The match can start as soon as two players are here. Up to five can join."}
          </p>
          <button
            type="button"
            onClick={onStart}
            disabled={!canStart}
            className="btn-primary shrink-0 px-7 py-3.5 text-base"
          >
            <Play size={16} aria-hidden="true" />
            {ready
              ? seconds !== null
                ? `Starting in ${seconds}s`
                : "Starting"
              : canStart
                ? "Start match"
                : "Need 2 players"}
          </button>
        </div>
      </section>
    </main>
  );
}
