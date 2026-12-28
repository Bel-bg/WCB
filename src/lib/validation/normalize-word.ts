export function normalizeWord(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidWordShape(word: string): boolean {
  return /^[A-Z]+$/.test(word);
}

export function isPalindrome(word: string): boolean {
  return word.length > 1 && word === [...word].reverse().join("");
}

export function containsRareLetter(word: string): boolean {
  return /[QXZ]/.test(word);
}

export function lastLetter(word: string): string | null {
  if (word.length === 0) return null;
  return word[word.length - 1];
}
