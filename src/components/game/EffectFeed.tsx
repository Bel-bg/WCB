"use client";

import type { PublicRoomState } from "@/lib/shared/types";

export function EffectFeed({ state }: { state: PublicRoomState }) {
  return (
    <div className="card p-4">
      <p className="eyebrow px-1">Effects</p>
      {state.effects.length === 0 ? (
        <p className="mt-3 px-1 text-sm text-ink-soft">No effects yet.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {state.effects.map((effect) => (
            <li key={effect.id} className="flex items-start gap-2.5 rounded-lg px-1">
              <span
                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                  effect.tone === "bonus"
                    ? "bg-accent"
                    : effect.tone === "malus"
                      ? "bg-danger"
                      : "bg-ink-faint"
                }`}
                aria-hidden="true"
              />
              <p className="text-sm leading-snug text-ink-soft">
                <span className="sr-only">
                  {effect.tone === "bonus" ? "Bonus. " : effect.tone === "malus" ? "Penalty. " : ""}
                </span>
                {effect.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
