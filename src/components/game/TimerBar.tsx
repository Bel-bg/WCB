"use client";

import type { TurnClock } from "@/components/game/use-turn-clock";
import { Clock } from "@/components/ui/icons";

export function TimerBar({ clock, active }: { clock: TurnClock; active: boolean }) {
  const seconds = Math.ceil(clock.remainingMs / 1000);
  const tone =
    clock.ratio <= 0.2 ? "bg-danger" : clock.ratio <= 0.45 ? "bg-warning" : "bg-ink";

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="eyebrow flex items-center gap-1.5">
          <Clock size={14} aria-hidden="true" />
          Clock
        </span>
        <span className="display text-2xl font-semibold tabular-nums">
          {seconds}s
          {clock.frozen ? (
            <span className="ml-2 text-xs font-normal tracking-wide text-ink-soft uppercase">
              Frozen
            </span>
          ) : null}
        </span>
      </div>
      <div
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sand"
        role="progressbar"
        aria-label="Time left"
        aria-valuemin={0}
        aria-valuemax={Math.round(clock.remainingMs)}
        aria-valuenow={Math.round(clock.remainingMs)}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-150 ease-linear ${
            active ? tone : "bg-ink-faint"
          }`}
          style={{ width: `${Math.max(0, Math.min(100, clock.ratio * 100))}%` }}
        />
      </div>
    </div>
  );
}
