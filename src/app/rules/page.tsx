import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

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
    <main className="mx-auto w-full max-w-3xl px-6 py-6 sm:px-10">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/" className="btn-ghost px-4 py-2 text-sm">
          Back
        </Link>
      </header>

      <h1 className="display mt-12 text-4xl font-semibold sm:text-5xl">How WCB works</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-ink-soft">
        Simple rule, deep match. Chain words, protect your clock, outlast the table.
      </p>

      <div className="mt-10 flex flex-col gap-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="display text-2xl font-semibold">{section.title}</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {section.lines.map((line) => (
                <li key={line} className="flex gap-3 leading-relaxed text-ink-soft">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {line}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-12 border-t border-line pt-6">
        <Link href="/" className="btn-primary inline-block px-8 py-3">
          Play
        </Link>
      </div>
    </main>
  );
}
