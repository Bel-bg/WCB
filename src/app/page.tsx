import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Mascot } from "@/components/ui/Mascot";
import { HomeForm } from "@/components/home/HomeForm";
import { ChainLink, Clock, Bolt, ArrowRight } from "@/components/ui/icons";

const features = [
  {
    icon: ChainLink,
    title: "One rule",
    text: "Each word starts with the last letter of the word before it. The first word is free. Words cannot repeat.",
    visual: (
      <div className="flex flex-wrap items-center gap-1.5">
        {["APPLE", "ELEPHANT", "TIGER", "RABBIT"].map((word, index) => (
          <span key={word} className="flex items-center gap-1.5">
            <span className="display rounded-lg border border-line bg-paper px-2.5 py-1.5 text-sm font-bold tracking-tight">
              {word.slice(0, -1)}
              <span className="text-accent">{word.slice(-1)}</span>
            </span>
            {index < 3 ? <ArrowRight size={12} className="text-ink-faint" /> : null}
          </span>
        ))}
      </div>
    ),
  },
  {
    icon: Clock,
    title: "Your clock",
    text: "Start with 10 seconds. Every valid word adds 10, up to 50. Run out of time and you are out.",
    visual: (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-ink-soft">
          <span>Reserve</span>
          <span className="font-semibold text-ink tabular-nums">26s</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-soft">
          <div className="h-full w-[52%] rounded-full bg-accent" />
        </div>
        <div className="flex gap-1.5">
          <span className="chip bg-accent-soft text-accent-dark border-transparent">+10s</span>
          <span className="chip">max 50s</span>
        </div>
      </div>
    ),
  },
  {
    icon: Bolt,
    title: "Seven twists",
    text: "Long words build shields. Rare letters reverse the table. Palindromes cut time. Stay sharp.",
    visual: (
      <div className="flex flex-wrap gap-1.5">
        {["Shield", "Time freeze", "Reversal", "Cursed letter", "Min length", "Fog", "Amputation"].map(
          (label) => (
            <span key={label} className="chip">
              {label}
            </span>
          ),
        )}
      </div>
    ),
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
          <Logo />
          <nav className="flex items-center gap-2">
            <Link href="/rules" className="btn-ghost px-4 py-2 text-sm">
              Rules
            </Link>
            <a href="#play" className="btn-primary px-4 py-2 text-sm">
              Play now
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
        <section className="grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-20">
          <div className="enter-rise">
            <span className="chip">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Real-time word duel · 2 to 5 players
            </span>
            <h1 className="display mt-5 text-[2.7rem] leading-[0.98] font-extrabold sm:text-6xl xl:text-7xl">
              One word
              <br />
              <span className="text-accent">starts</span> the next.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">
              Chain English words with friends. Every letter you leave behind is the next
              player&apos;s problem. Miss a word, lose the match. Free, no account.
            </p>
            <div id="play" className="mt-8 scroll-mt-24">
              <HomeForm />
            </div>
          </div>

          <div className="relative enter-rise">
            <div className="pointer-events-none absolute -top-[98px] right-5 z-10 hidden sm:block">
              <Mascot size={128} className="mascot-bob drop-shadow-sm" />
            </div>
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <span className="eyebrow">Live chain</span>
                <span className="chip bg-accent-soft border-transparent text-accent-dark">
                  Your turn
                </span>
              </div>
              <div className="space-y-2.5 px-5 py-5 sm:px-6">
                {[
                  { word: "APPLE", who: "Robin", pts: 10 },
                  { word: "ELEPHANT", who: "Maya", pts: 15 },
                  { word: "TIGER", who: "Sam", pts: 10 },
                ].map((entry) => (
                  <div key={entry.word} className="flex items-center justify-between gap-3">
                    <span className="display text-lg font-bold tracking-tight sm:text-xl">
                      {entry.word.slice(0, -1)}
                      <span className="text-accent">{entry.word.slice(-1)}</span>
                    </span>
                    <span className="text-xs text-ink-soft">
                      {entry.who} · +{entry.pts} pts
                    </span>
                  </div>
                ))}
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-paper px-4 py-3">
                  <span className="display grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent text-2xl font-extrabold text-white">
                    R
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">Start with R</p>
                    <p className="text-xs text-ink-soft">10s left on the clock</p>
                  </div>
                  <span className="ml-auto h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 pb-14 md:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="card flex flex-col p-5 sm:p-6">
              <feature.icon size={20} className="text-accent" aria-hidden="true" />
              <h2 className="display mt-4 text-xl font-bold">{feature.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{feature.text}</p>
              <div className="mt-5 rounded-xl border border-line bg-paper p-3.5">{feature.visual}</div>
            </article>
          ))}
        </section>

        <section className="card relative mb-14 flex flex-col items-center overflow-hidden px-6 pb-10 pt-12 text-center">
          <div className="absolute -top-9 left-1/2 -translate-x-1/2">
            <Mascot size={96} mood="happy" className="mascot-bob" />
          </div>
          <h2 className="display mt-8 text-3xl font-extrabold sm:text-4xl">
            Free to play. On every screen.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
            Pick a name, get matched in seconds, and outlast everyone at the table.
          </p>
          <a href="#play" className="btn-primary mt-6 px-6 py-3">
            <ArrowRight size={16} aria-hidden="true" />
            Play now
          </a>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto w-full max-w-6xl px-5 pt-8 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
            <nav className="flex flex-wrap gap-4">
              <Link href="/rules" className="hover:text-ink">
                Rules
              </Link>
              <a href="#play" className="hover:text-ink">
                Play
              </a>
            </nav>
            <span>Words, not luck. The server calls the shots.</span>
          </div>
          <p
            aria-hidden="true"
            className="wordmark-fade display pointer-events-none mt-6 -mb-3 text-center text-[26vw] leading-[0.8] font-extrabold select-none sm:text-[22rem]"
          >
            WCB
          </p>
        </div>
      </footer>
    </div>
  );
}
