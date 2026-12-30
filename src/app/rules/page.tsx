import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Mascot } from "@/components/ui/Mascot";

const sections = [
  {
    title: "The chain",
    lines: [
      "Two to five players take turns. The first word is free.",
      "Each next word must start with the last letter of the word before it.",
      "Words are English, A to Z only. A word can be played once per match.",
      "A rejected word eliminates you, unless a shield saves you.",
    ],
  },
  {
    title: "Your clock",
    lines: [
      "You start with 10 seconds of reserve.",
      "A valid word adds 10 seconds, up to 50.",
      "Unused time is kept. The server measures it, not the browser.",
      "If the reserve hits zero, you are out.",
    ],
  },
  {
    title: "Effects",
    lines: [
      "Shield: a word of 8 letters or more stores one shield.",
      "Time freeze: a word under 2 seconds protects the first 3 seconds of your next turn.",
      "Reversal: a word with Q, X or Z flips the turn direction.",
      "Cursed letter: a word ending in Q, X or Z hands a hard letter to the next player.",
      "Minimum length: a word of 9 letters or more forces at least 5 letters on the next turn.",
      "Fog: three fast words in a row hide the next player's typing.",
      "Amputation: a palindrome costs the next player 3 seconds.",
    ],
  },
  {
    title: "Points",
    lines: [
      "A valid word gives 10 pts.",
      "Long words, fast answers, rare letters and palindromes add more.",
      "Winner gets 30 pts, second 15, third 5.",
      "The last player alive wins, even if someone else scored more pts.",
    ],
  },
];

export default function RulesPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line/70">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-3.5 sm:px-8">
          <Logo />
          <Link href="/" className="btn-ghost px-4 py-2 text-sm">
            Back
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex items-start justify-between gap-6">
          <div>
            <span className="chip">How it works</span>
            <h1 className="display mt-4 text-4xl font-extrabold sm:text-5xl">
              Simple rule, <span className="text-accent">deep match.</span>
            </h1>
            <p className="mt-3 max-w-xl leading-relaxed text-ink-soft">
              Chain words, protect your clock, outlast the table.
            </p>
          </div>
          <Mascot size={104} className="mascot-bob hidden shrink-0 sm:block" />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {sections.map((section) => (
            <section key={section.title} className="card p-5 sm:p-6">
              <h2 className="display text-xl font-bold">{section.title}</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {section.lines.map((line) => (
                  <li key={line} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="btn-primary px-7 py-3">
            Play
          </Link>
          <Link href="/#play" className="btn-ghost px-7 py-3">
            Pick a name
          </Link>
        </div>
      </main>
    </div>
  );
}
