"use client";

import type { RejectFeedback } from "@/hooks/use-game-socket";
import type { PublicRoomState } from "@/lib/shared/types";
import { useTurnClock } from "@/components/game/use-turn-clock";
import { TurnPanel } from "@/components/game/TurnPanel";
import { PlayerRail } from "@/components/game/PlayerRail";
import { WordBasket } from "@/components/game/WordBasket";
import { EffectFeed } from "@/components/game/EffectFeed";
import { Logo } from "@/components/ui/Logo";
import { Users } from "@/components/ui/icons";

interface GameScreenProps {
  state: PublicRoomState;
  playerId: string | null;
  reject: RejectFeedback | null;
  pendingWord: boolean;
  serverNow: () => number;
  onSubmit: (word: string) => void;
  onLeave: () => void;
  onClearReject: () => void;
}

export function GameScreen({
  state,
  playerId,
  reject,
  pendingWord,
  serverNow,
  onSubmit,
  onLeave,
  onClearReject,
}: GameScreenProps) {
  const clock = useTurnClock(state, serverNow);
  const isMyTurn = state.activePlayerId === playerId;
  const activePlayer = state.players.find((player) => player.id === state.activePlayerId);
  const me = state.players.find((player) => player.id === playerId);
  const watching = me ? !me.alive : false;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 py-4 sm:px-8 sm:py-6">
      <header className="flex items-center justify-between gap-3 pb-4">
        <Logo />
        <div className="flex items-center gap-2 text-xs text-ink-soft">
          <span className="chip hidden sm:inline-flex">
            <Users size={13} aria-hidden="true" />
            {state.players.length} players
          </span>
          <span className="chip hidden md:inline-flex">
            Room {state.roomId.slice(0, 4).toUpperCase()}
          </span>
          <button type="button" onClick={onLeave} className="btn-ghost px-3 py-2">
            Leave
          </button>
        </div>
      </header>

      {watching ? (
        <p className="mb-4 rounded-xl border border-line bg-soft px-4 py-2.5 text-sm text-ink-soft">
          You are out of this match. The rest of the chain plays on.
        </p>
      ) : null}

      <div className="grid flex-1 grid-cols-1 content-start gap-4 lg:grid-cols-[220px_minmax(0,1fr)_250px] lg:items-start">
        <aside className="order-3 lg:order-1">
          <PlayerRail state={state} playerId={playerId} />
        </aside>

        <div className="order-1 flex flex-col gap-4 lg:order-2">
          <TurnPanel
            state={state}
            isMyTurn={isMyTurn}
            activePlayer={activePlayer}
            clock={clock}
            reject={reject}
            pendingWord={pendingWord}
            onSubmit={onSubmit}
            onClearReject={onClearReject}
          />
          <WordBasket state={state} />
        </div>

        <aside className="order-2 lg:order-3">
          <EffectFeed state={state} />
        </aside>
      </div>
    </main>
  );
}
