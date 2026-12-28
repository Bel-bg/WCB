"use client";

import { useEffect, useRef, useState } from "react";
import { WORD_MAX_LENGTH } from "@/lib/shared/constants";
import type { PublicPlayer, PublicRoomState } from "@/lib/shared/types";
import type { RejectFeedback } from "@/hooks/use-game-socket";
import type { TurnClock } from "@/components/game/use-turn-clock";
import { TimerBar } from "@/components/game/TimerBar";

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
    <section className="surface relative flex flex-col gap-6 px-6 py-7 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div>
          <p className="eyebrow">Current word</p>
          <p className="display mt-1 text-3xl font-semibold sm:text-4xl">
            {state.currentWord ?? "None yet"}
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            {isMyTurn
              ? "Your turn."
              : activePlayer
                ? `${activePlayer.nickname} is choosing a word.`
                : "Waiting for the next player."}
          </p>
        </div>
        <div className="text-right">
          <p className="eyebrow">{expected ? "Start with" : "Any word"}</p>
          <p
            className={`display mt-1 text-6xl leading-none font-semibold sm:text-7xl ${
              expected ? "text-accent" : "text-ink"
            }`}
            aria-label={expected ? `Word must start with ${expected}` : "Any word"}
          >
            {expected ?? "?"}
          </p>
        </div>
      </div>

      <TimerBar clock={clock} active={isMyTurn} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div
            className={`relative flex-1 ${reject ? "shake" : ""}`}
            key={reject?.at ?? "steady"}
          >
            <label htmlFor="word" className="eyebrow block">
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
              className="field display mt-2 py-2 text-3xl tracking-wide uppercase caret-accent disabled:text-ink-faint"
              aria-invalid={reject ? true : undefined}
              aria-describedby="word-hint"
            />
          </div>
          <button
            type="submit"
            className="btn-primary display px-8 py-3 text-lg font-semibold sm:w-auto"
            disabled={!isMyTurn || pendingWord || value.length === 0}
          >
            {pendingWord ? "Sending" : "Send"}
          </button>
        </div>

        <div id="word-hint" className="flex min-h-5 flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {reject ? (
            <span className="text-danger" role="alert">
              {reject.message}
            </span>
          ) : (
            <span className="text-ink-soft">
              Enter sends. Paste is off, type it out.
            </span>
          )}
          {state.minLength > 0 ? (
            <span className="rounded-full border border-line px-3 py-0.5 text-xs text-ink-soft">
              Minimum {state.minLength} letters
            </span>
          ) : null}
          {state.fogActive ? (
            <span className="rounded-full border border-line px-3 py-0.5 text-xs text-ink-soft">
              Fog: letters hidden
            </span>
          ) : null}
          {state.direction === -1 ? (
            <span className="rounded-full border border-line px-3 py-0.5 text-xs text-ink-soft">
              Rotation reversed
            </span>
          ) : null}
        </div>
      </form>
    </section>
  );
}
