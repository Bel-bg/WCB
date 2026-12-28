"use client";

import type { PublicRoomState } from "@/lib/shared/types";

export function ChainTape({ state }: { state: PublicRoomState }) {
  return (
    <div className="surface flex flex-col px-5 py-5">
      <div className="flex items-center justify-between">
        <p className="eyebrow">Chain</p>
        <p className="text-xs text-ink-soft">{state.history.length}</p>
      </div>
      {state.history.length === 0 ? (
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          The chain is empty. The first player picks any English word.
        </p>
      ) : (
        <ol className="mt-4 flex max-h-72 flex-col gap-3 overflow-y-auto pr-1">
          {state.history.map((entry, index) => (
            <li key={`${entry.word}-${index}`} className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <p
                  className={`display truncate uppercase ${
                    index === 0 ? "text-xl font-semibold" : "text-base"
                  }`}
                >
                  {entry.word}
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
