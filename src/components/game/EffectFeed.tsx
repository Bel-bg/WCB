"use client";

import type { PublicRoomState } from "@/lib/shared/types";

export function EffectFeed({ state }: { state: PublicRoomState }) {
  return (
    <div className="surface px-5 py-5">
      <p className="eyebrow">Effects</p>
      {state.effects.length === 0 ? (
        <p className="mt-3 text-sm text-ink-soft">No effects yet.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2.5">
          {state.effects.map((effect) => (
            <li key={effect.id} className="flex items-start gap-2.5">
              <span
                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                  effect.tone === "bonus"
                    ? "bg-success"
                    : effect.tone === "malus"
                      ? "bg-accent"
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
