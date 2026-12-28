import words from "an-array-of-english-words";

let cache: Set<string> | null = null;

export function getDictionary(): Set<string> {
  if (cache) return cache;
  const set = new Set<string>();
  for (const entry of words as string[]) {
    const word = entry.toUpperCase();
    if (/^[A-Z]{2,}$/.test(word)) set.add(word);
  }
  cache = set;
  return cache;
}

export function isKnownWord(word: string): boolean {
  return getDictionary().has(word);
}
