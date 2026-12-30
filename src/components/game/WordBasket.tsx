"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { PublicRoomState } from "@/lib/shared/types";

function slot(index: number) {
  const row = Math.floor(index / 4);
  const col = index % 4;
  const x = Math.min(88, Math.max(12, 15 + col * 23.3 + ((index * 37) % 9) - 4));
  const y = Math.min(82, Math.max(18, 20 + row * 30 + ((index * 53) % 11) - 5));
  const rot = ((index * 47) % 15) - 7;
  return { x, y, rot };
}

export function WordBasket({ state }: { state: PublicRoomState }) {
  const trayRef = useRef<HTMLDivElement>(null);
  const prevTop = useRef<string | null>(null);
  const first = useRef(true);
  const topWord = state.history[0]?.word ?? null;

  useEffect(() => {
    const tray = trayRef.current;
    if (!tray) return;
    const tiles = Array.from(tray.querySelectorAll<HTMLElement>("[data-tile]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isNew = !first.current && topWord !== prevTop.current;

    for (const el of tiles) {
      const index = Number(el.dataset.index);
      const { x, y, rot } = slot(index);
      const scale = 1 - Math.min(index, 10) * 0.025;
      const opacity = 1 - Math.min(index * 0.055, 0.45);

      if (reduced || first.current) {
        gsap.set(el, {
          left: `${x}%`,
          top: `${y}%`,
          xPercent: -50,
          yPercent: -50,
          rotation: rot,
          scale,
          opacity,
        });
        continue;
      }

      if (isNew && index === 0) {
        gsap.set(el, { left: `${x}%`, xPercent: -50, yPercent: -50 });
        gsap.fromTo(
          el,
          { top: "-30%", rotation: rot - 22, scale: 0.55, opacity: 0 },
          {
            top: `${y}%`,
            rotation: rot,
            scale,
            opacity,
            duration: 0.65,
            ease: "back.out(1.5)",
          },
        );
      } else {
        gsap.to(el, {
          left: `${x}%`,
          top: `${y}%`,
          rotation: rot,
          scale,
          opacity,
          duration: 0.5,
          ease: "power3.out",
        });
      }
    }

    if (isNew && !reduced) {
      gsap.fromTo(
        tray,
        { rotation: -0.5 },
        { rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.45)" },
      );
    }

    prevTop.current = topWord;
    first.current = false;
  }, [topWord, state.history.length]);

  return (
    <section className="card flex flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between px-1">
        <p className="eyebrow">Word basket</p>
        <p className="text-xs text-ink-soft tabular-nums">
          {state.history.length} {state.history.length === 1 ? "word" : "words"}
        </p>
      </div>

      <div
        ref={trayRef}
        className="relative mt-3 h-60 overflow-hidden rounded-2xl border border-line bg-paper sm:h-64"
        style={{
          backgroundImage: "radial-gradient(var(--color-line) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <span
          className="pointer-events-none absolute inset-2 rounded-xl border border-dashed border-line"
          aria-hidden="true"
        />
        {state.history.length === 0 ? (
          <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm leading-relaxed text-ink-soft">
            The basket is empty. The first player picks any English word.
          </p>
        ) : (
          <ol aria-label="Words played in this match">
            {state.history.map((entry, index) => (
              <li
                key={entry.word}
                data-tile
                data-index={index}
                className="absolute left-0 top-0 will-change-transform"
                style={{ zIndex: 20 - index }}
              >
                <div
                  className={`flex max-w-[118px] flex-col rounded-xl border bg-card px-2.5 py-1.5 sm:max-w-[150px] ${
                    index === 0
                      ? "border-accent border-b-[3px] border-b-accent shadow-[0_10px_24px_-12px_rgba(79,143,56,0.6)]"
                      : "border-line border-b-[3px] border-b-line shadow-[0_6px_18px_-10px_rgba(21,24,15,0.35)]"
                  }`}
                >
                  <p
                    className={`display truncate font-bold uppercase tracking-wide ${
                      index === 0 ? "text-base" : "text-sm"
                    }`}
                    title={entry.word}
                  >
                    {entry.word.slice(0, -1)}
                    <span className="text-accent">{entry.word.slice(-1)}</span>
                  </p>
                  <p className="flex items-baseline justify-between gap-2 text-[10px] text-ink-soft">
                    <span className="truncate">{entry.nickname}</span>
                    <span className="shrink-0 tabular-nums">+{entry.points}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
