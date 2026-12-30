"use client";

import Link from "next/link";
import type { GameResult, PublicRoomState } from "@/lib/shared/types";
import { Crown } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { Mascot } from "@/components/ui/Mascot";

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
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 py-4 sm:px-8 sm:py-6">
      <header className="flex items-center justify-between">
        <Logo href="/" />
        <Link href="/rules" className="btn-ghost px-4 py-2 text-sm">
          Rules
        </Link>
      </header>

      <section className="flex flex-1 flex-col justify-center py-10">
        <div className="relative">
          <Mascot
            size={96}
            mood="win"
            className="mascot-bob absolute -top-20 right-2 hidden sm:block"
          />
          <span className="chip">
            <Crown size={13} aria-hidden="true" />
            Match finished
          </span>
          <h1 className="display mt-3 text-4xl leading-tight font-extrabold sm:text-5xl">
            {winner ? (
              <>
                {winner.nickname} <span className="text-accent">wins</span>
              </>
            ) : (
              "No winner"
            )}
          </h1>
          <p className="mt-2 text-ink-soft">
            {winner ? `${winner.score} pts. Last player standing.` : "Everyone fell."}
          </p>
        </div>

        <div className="card mt-7 p-4 sm:p-5">
          <div className="flex items-center justify-between px-1">
            <p className="eyebrow">Final ranking</p>
            <p className="text-xs text-ink-soft tabular-nums">{state.players.length} players</p>
          </div>
          <ol className="mt-3 flex flex-col gap-1.5">
            {result.players.map((player) => (
              <li
                key={player.id}
                className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                  player.id === playerId
                    ? "border-accent bg-accent-soft/50"
                    : "border-transparent odd:bg-paper"
                }`}
              >
                <span className="display grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-card text-sm font-bold text-ink-soft tabular-nums">
                  {player.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {player.nickname}
                    {player.id === playerId ? (
                      <span className="ml-2 text-[10px] font-medium tracking-wide text-ink-soft uppercase">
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
                <span className="display shrink-0 text-lg font-bold tabular-nums">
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

        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={onPlayAgain} className="btn-primary px-7 py-3">
            Play again
          </button>
          <button type="button" onClick={onLeave} className="btn-ghost px-7 py-3">
            Leave match
          </button>
        </div>
      </section>
    </main>
  );
}
