"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useGameSocket } from "@/hooks/use-game-socket";
import { getStoredNickname } from "@/lib/session";
import { Logo } from "@/components/ui/Logo";
import { LobbyScreen } from "@/components/lobby/LobbyScreen";
import { GameScreen } from "@/components/game/GameScreen";
import { ResultsScreen } from "@/components/results/ResultsScreen";

export function GameClient() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const startedRef = useRef(false);
  const {
    state,
    playerId,
    connected,
    joining,
    error,
    reject,
    pendingWord,
    join,
    submit,
    leave,
    playAgain,
    serverNow,
    clearReject,
  } = useGameSocket();

  useEffect(() => {
    const stored = getStoredNickname();
    if (!stored) {
      router.replace("/");
      return;
    }
    setNickname(stored);
    if (!startedRef.current) {
      startedRef.current = true;
      join(stored);
    }
  }, [join, router]);

  if (!nickname) return null;

  if (error && !state) {
    return (
      <main className="mx-auto grid min-h-dvh w-full max-w-md place-items-center px-6">
        <div className="surface w-full px-8 py-10 text-center">
          <p className="eyebrow">Connection</p>
          <h1 className="display mt-3 text-2xl font-semibold">{error}</h1>
          <button
            type="button"
            onClick={() => {
              startedRef.current = true;
              join(nickname);
            }}
            className="btn-primary mt-8 px-8 py-3"
          >
            Try again
          </button>
          <Link href="/" className="mt-4 block text-sm text-ink-soft underline">
            Back home
          </Link>
        </div>
      </main>
    );
  }

  if (!state) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-6 py-6 sm:px-10">
        <header>
          <Logo />
        </header>
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <p className="eyebrow">{joining ? "Finding a match" : "Connecting"}</p>
          <p className="display pulse-soft text-3xl font-semibold">
            {connected ? "Waiting for the server" : "Reaching the server"}
          </p>
          <div className="mt-4 flex gap-2" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((seat) => (
              <span
                key={seat}
                className="h-2 w-2 rounded-full bg-line"
                style={{ animationDelay: `${seat * 120}ms` }}
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-dvh">
      {state.state === "FINISHED" && state.result ? (
        <ResultsScreen
          state={state}
          result={state.result}
          playerId={playerId}
          onPlayAgain={() => playAgain(nickname)}
          onLeave={leave}
        />
      ) : state.state === "PLAYING" ? (
        <GameScreen
          state={state}
          playerId={playerId}
          reject={reject}
          pendingWord={pendingWord}
          serverNow={serverNow}
          onSubmit={submit}
          onLeave={leave}
          onClearReject={clearReject}
        />
      ) : (
        <LobbyScreen
          state={state}
          playerId={playerId}
          serverNow={serverNow}
          onLeave={leave}
        />
      )}
    </div>
  );
}
