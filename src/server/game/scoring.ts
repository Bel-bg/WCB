import {
  SCORE_BASE,
  SCORE_FAST_WORD,
  SCORE_LONG_WORD,
  SCORE_PALINDROME,
  SCORE_RARE_LETTER,
} from "@/lib/shared/constants";
import { containsRareLetter, isPalindrome } from "@/lib/validation/normalize-word";

export function scoreWord(word: string, elapsedMs: number): number {
  let points = SCORE_BASE;
  if (word.length >= 8) {
    points += Math.min(10, (word.length - 7) * SCORE_LONG_WORD);
  }
  if (elapsedMs < 3_000) points += SCORE_FAST_WORD;
  if (containsRareLetter(word)) points += SCORE_RARE_LETTER;
  if (isPalindrome(word)) points += SCORE_PALINDROME;
  return points;
}

export function rankBonus(rank: number): number {
  if (rank === 1) return 30;
  if (rank === 2) return 15;
  if (rank === 3) return 5;
  return 0;
}
