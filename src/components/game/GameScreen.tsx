"use client";

import type { RejectFeedback } from "@/hooks/use-game-socket";
import type { PublicRoomState } from "@/lib/shared/types";
import { useTurnClock } from "@/components/game/use-turn-clock";
import { TurnPanel } from "@/components/game/TurnPanel";
import { PlayerRail } from "@/components/game/PlayerRail";
import { ChainTape } from "@/components/game/ChainTape";
import { EffectFeed } from "@/components/game/EffectFeed";
import { Logo } from "@/components/ui/Logo";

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
      <header className="flex items-center justify-between gap-4 pb-4">
        <Logo />
        <div className="flex items-center gap-3 text-xs text-ink-soft">
          <span className="tabular-nums">{state.players.length} players</span>
          <span className="hidden sm:inline">Room {state.roomId.slice(0, 4).toUpperCase()}</span>
          <button type="button" onClick={onLeave} className="btn-ghost px-3 py-1.5">
            Leave
          </button>
        </div>
      </header>

      {watching ? (
        <p className="mb-4 rounded-[10px] border border-line bg-surface-strong px-4 py-2.5 text-sm text-ink-soft">
          You are out of this match. The rest of the chain plays on.
        </p>
      ) : null}

      <div className="grid flex-1 grid-cols-1 content-start gap-4 lg:grid-cols-[236px_minmax(0,1fr)_280px] lg:content-center">
        <aside className="order-2 lg:order-1">
          <PlayerRail state={state} playerId={playerId} />
        </aside>

        <div className="order-1 lg:order-2">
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
        </div>

        <aside className="order-3 flex flex-col gap-4">
          <ChainTape state={state} />
          <EffectFeed state={state} />
        </aside>
      </div>
    </main>
  );
}
