"use client";

import { useEffect, useRef, useState } from "react";
import { WORD_MAX_LENGTH } from "@/lib/shared/constants";
import type { PublicPlayer, PublicRoomState } from "@/lib/shared/types";
import type { RejectFeedback } from "@/hooks/use-game-socket";
import type { TurnClock } from "@/components/game/use-turn-clock";
import { TimerBar } from "@/components/game/TimerBar";
import { AlertCircle } from "@/components/ui/icons";

interface TurnPanelProps {
  state: PublicRoomState;
  isMyTurn: boolean;
  activePlayer: PublicPlayer | undefined;
  clock: TurnClock;
  reject: RejectFeedback | null;
  pendingWord: boolean;
  onSubmit: (word: string) => void;
  onClearReject: () => void;
}

export function TurnPanel({
  state,
  isMyTurn,
  activePlayer,
  clock,
  reject,
  pendingWord,
  onSubmit,
  onClearReject,
}: TurnPanelProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const turnKey = `${state.activePlayerId ?? "none"}-${state.turnStartedAt ?? 0}`;

  useEffect(() => {
    setValue("");
    if (isMyTurn) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [turnKey, isMyTurn]);

  const expected = state.expectedLetter;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isMyTurn || pendingWord) return;
    const word = value.trim();
    if (!word) return;
    onSubmit(word);
    setValue("");
  }

  return (
    <section
      className={`card relative flex flex-col gap-5 p-5 transition-shadow sm:p-7 ${
        isMyTurn ? "ring-2 ring-accent/60" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">Current word</p>
          <p className="display mt-1 truncate text-3xl font-extrabold tracking-tight uppercase sm:text-4xl">
            {state.currentWord ?? "Start"}
          </p>
          <p className="mt-1.5 text-sm text-ink-soft">
            {isMyTurn
              ? "Your turn. Pick a word."
              : activePlayer
                ? `${activePlayer.nickname} is choosing a word.`
                : "Waiting for the next player."}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="eyebrow">{expected ? "Start with" : "Any word"}</p>
          <div
            className={`display mt-1.5 grid h-20 w-20 place-items-center rounded-2xl text-5xl font-extrabold leading-none sm:h-24 sm:w-24 sm:text-6xl ${
              expected ? "bg-accent text-white" : "border border-line bg-paper text-ink"
            }`}
            aria-label={expected ? `Word must start with ${expected}` : "Any word"}
          >
            {expected ?? "?"}
          </div>
        </div>
      </div>

      <TimerBar clock={clock} active={isMyTurn} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div
            className={`flex-1 ${reject ? "shake" : ""}`}
            key={reject?.at ?? "steady"}
          >
            <label htmlFor="word" className="sr-only">
              Your word
            </label>
            <input
              id="word"
              ref={inputRef}
              value={state.fogActive && isMyTurn ? "*".repeat(value.length) : value}
              onChange={(event) => {
                if (!isMyTurn) return;
                const raw = event.target.value.replace(/[^a-zA-Z]/g, "");
                setValue(raw.toUpperCase());
                if (reject) onClearReject();
              }}
              onPaste={(event) => event.preventDefault()}
              onDrop={(event) => event.preventDefault()}
              onContextMenu={(event) => event.preventDefault()}
              disabled={!isMyTurn}
              maxLength={WORD_MAX_LENGTH}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              enterKeyHint="send"
              placeholder={
                !isMyTurn
                  ? "Not your turn"
                  : expected
                    ? `${expected}...`
                    : "Type any English word"
              }
              className="display w-full rounded-2xl border border-line bg-paper px-4 py-3.5 text-2xl font-bold tracking-wide text-ink uppercase outline-none transition-colors placeholder:font-medium placeholder:tracking-normal placeholder:text-ink-faint focus:border-accent disabled:cursor-not-allowed disabled:bg-paper/60 disabled:text-ink-faint sm:text-3xl"
              aria-invalid={reject ? true : undefined}
              aria-describedby="word-hint"
            />
          </div>
          <button
            type="submit"
            className="btn-primary px-7 py-3.5 text-base sm:self-stretch"
            disabled={!isMyTurn || pendingWord || value.length === 0}
          >
            {pendingWord ? "Sending" : "Send"}
          </button>
        </div>

        <div id="word-hint" className="flex min-h-5 flex-wrap items-center gap-2 text-sm">
          {reject ? (
            <span className="flex items-center gap-1.5 text-danger" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              {reject.message}
            </span>
          ) : (
            <span className="text-ink-soft">Enter sends. Paste is off, type it out.</span>
          )}
          {state.minLength > 0 ? (
            <span className="chip">Minimum {state.minLength} letters</span>
          ) : null}
          {state.fogActive ? <span className="chip">Fog: letters hidden</span> : null}
          {state.direction === -1 ? <span className="chip">Rotation reversed</span> : null}
        </div>
      </form>
    </section>
  );
}
