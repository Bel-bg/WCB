"use client";

import Link from "next/link";
import type { GameResult, PublicRoomState } from "@/lib/shared/types";
import { Crown } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";

interface ResultsScreenProps {
  state: PublicRoomState;
  result: GameResult;
  playerId: string | null;
  onPlayAgain: () => void;
  onLeave: () => void;
}

export function ResultsScreen({
  state,
  result,
  playerId,
  onPlayAgain,
  onLeave,
}: ResultsScreenProps) {
  const winner = result.players.find((player) => player.id === result.winnerId);
  const me = result.players.find((player) => player.id === playerId);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-6 py-6 sm:px-10">
      <header className="flex items-center justify-between">
        <Logo href="/" />
        <Link href="/rules" className="text-sm text-ink-soft underline">
          Rules
        </Link>
      </header>

      <section className="flex flex-1 flex-col justify-center py-10">
        <p className="eyebrow flex items-center gap-1.5">
          <Crown size={14} aria-hidden="true" />
          Match finished
        </p>
        <h1 className="display mt-2 text-5xl leading-tight font-semibold">
          {winner ? `${winner.nickname} wins` : "No winner"}
        </h1>
        <p className="mt-3 text-ink-soft">
          {winner ? `${winner.score} pts. Last player standing.` : "Everyone fell."}
        </p>

        <div className="surface mt-8 px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between">
            <p className="eyebrow">Final ranking</p>
            <p className="text-xs text-ink-soft">{state.players.length} players</p>
          </div>
          <ol className="mt-3 divide-y divide-line">
            {result.players.map((player) => (
              <li
                key={player.id}
                className={`flex items-center gap-4 py-3 ${
                  player.id === playerId ? "font-medium" : ""
                }`}
              >
                <span className="display w-6 text-xl text-ink-soft tabular-nums">
                  {player.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate">
                    {player.nickname}
                    {player.id === playerId ? (
                      <span className="ml-2 text-[10px] tracking-wide text-ink-soft uppercase">
                        you
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {player.words} {player.words === 1 ? "word" : "words"}
                    {player.lastWord ? `, last: ${player.lastWord}` : ""}
                  </p>
                  {player.outReason ? (
                    <p className="mt-0.5 text-xs text-danger">{player.outReason}.</p>
                  ) : null}
                </div>
                <span className="display text-lg font-semibold tabular-nums">
                  {player.score} pts
                </span>
              </li>
            ))}
          </ol>
        </div>

        {me ? (
          <p className="mt-4 text-sm text-ink-soft">
            You placed {me.rank} of {result.players.length} with {me.score} pts.
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={onPlayAgain} className="btn-primary px-8 py-3">
            Play again
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="btn-ghost px-8 py-3"
          >
            Leave match
          </button>
        </div>
      </section>
    </main>
  );
}
