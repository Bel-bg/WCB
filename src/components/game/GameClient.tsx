"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useGameSocket } from "@/hooks/use-game-socket";
import { getStoredNickname } from "@/lib/session";
import { Logo } from "@/components/ui/Logo";
import { Mascot } from "@/components/ui/Mascot";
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
    startMatch,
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
      <main className="mx-auto grid min-h-dvh w-full max-w-md place-items-center px-5">
        <div className="card w-full px-7 py-9 text-center">
          <div className="flex justify-center">
            <Mascot size={96} mood="worried" />
          </div>
          <p className="eyebrow mt-4">Connection</p>
          <h1 className="display mt-2 text-2xl font-bold">{error}</h1>
          <button
            type="button"
            onClick={() => {
              startedRef.current = true;
              join(nickname);
            }}
            className="btn-primary mt-6 w-full px-7 py-3"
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
      <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-5 py-4 sm:px-8 sm:py-6">
        <header>
          <Logo />
        </header>
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Mascot size={120} className="mascot-bob" />
          <p className="eyebrow">{joining ? "Finding a match" : "Connecting"}</p>
          <p className="display pulse-soft text-3xl font-extrabold">
            {connected ? "Waiting for the server" : "Reaching the server"}
          </p>
          <div className="mt-2 flex gap-2" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((seat) => (
              <span
                key={seat}
                className="h-2 w-2 rounded-full bg-accent/50"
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
          onStart={startMatch}
          onLeave={leave}
        />
      )}
    </div>
  );
}
