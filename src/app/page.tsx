import Link from "next/link";
import { ChainMark } from "@/components/ui/ChainMark";
import { Logo } from "@/components/ui/Logo";
import { HomeForm } from "@/components/home/HomeForm";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-6 py-6 sm:px-10">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/rules" className="btn-ghost px-4 py-2 text-sm">
          Rules
        </Link>
      </header>

      <section className="grid flex-1 items-center gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-0">
        <div>
          <p className="eyebrow">Real-time word duel</p>
          <h1 className="display mt-4 text-5xl leading-[1.02] font-semibold sm:text-6xl lg:text-7xl">
            One word
            <br />
            starts the next.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-soft">
            Two to five players chain English words. Every letter you leave behind
            becomes the next player&apos;s problem. Miss a word and you are out.
          </p>
          <div className="mt-10">
            <HomeForm />
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="surface px-10 py-12">
            <p className="eyebrow">The chain</p>
            <p className="display mt-4 text-4xl leading-tight font-semibold">
              APPLE
              <br />
              <span className="text-accent">E</span>LEPHANT
              <br />
              <span className="text-accent">T</span>IGER
              <br />
              <span className="text-accent">R</span>ABBIT
            </p>
            <div className="mt-10">
              <ChainMark />
            </div>
            <p className="mt-8 text-sm leading-relaxed text-ink-soft">
              Ten seconds start on your clock. A good word buys more. Long, fast and
              rare letters pay more points.
            </p>
          </div>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-5 text-xs text-ink-soft">
        <span>WCB, Word Chain Battle</span>
        <span>Words, not luck: play fair, the server calls the shots.</span>
      </footer>
    </main>
  );
}
