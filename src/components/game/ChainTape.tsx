"use client";

import type { PublicRoomState } from "@/lib/shared/types";

export function ChainTape({ state }: { state: PublicRoomState }) {
  return (
    <div className="card flex flex-col p-4">
      <div className="flex items-center justify-between px-1">
        <p className="eyebrow">Chain</p>
        <p className="text-xs text-ink-soft tabular-nums">{state.history.length}</p>
      </div>
      {state.history.length === 0 ? (
        <p className="mt-3 px-1 text-sm leading-relaxed text-ink-soft">
          The chain is empty. The first player picks any English word.
        </p>
      ) : (
        <ol className="mt-3 flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
          {state.history.map((entry, index) => (
            <li
              key={`${entry.word}-${index}`}
              className="flex items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 odd:bg-paper"
            >
              <div className="min-w-0">
                <p
                  className={`display truncate font-bold uppercase ${
                    index === 0 ? "text-lg" : "text-sm"
                  }`}
                >
                  {entry.word.slice(0, -1)}
                  <span className="text-accent">{entry.word.slice(-1)}</span>
                </p>
                <p className="truncate text-xs text-ink-soft">{entry.nickname}</p>
              </div>
              <span className="shrink-0 text-xs text-ink-soft tabular-nums">
                +{entry.points}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
