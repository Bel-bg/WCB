import {
  AMPUTATION_MS,
  FAST_WORD_MS,
  FREEZE_TRIGGER_MS,
  MIN_LENGTH_REQUIRED,
  MIN_LENGTH_TRIGGER,
  SHIELD_MIN_LENGTH,
} from "@/lib/shared/constants";
import { containsRareLetter, isPalindrome, lastLetter } from "@/lib/validation/normalize-word";

export interface TriggeredEffects {
  shield: boolean;
  freeze: boolean;
  reversal: boolean;
  cursedLetter: boolean;
  minLength: number;
  amputation: boolean;
}

export function collectEffects(word: string, elapsedMs: number): TriggeredEffects {
  const endsRare = /[QXZ]$/.test(word);
  return {
    shield: word.length >= SHIELD_MIN_LENGTH,
    freeze: elapsedMs < FREEZE_TRIGGER_MS,
    reversal: containsRareLetter(word),
    cursedLetter: endsRare,
    minLength: word.length >= MIN_LENGTH_TRIGGER ? MIN_LENGTH_REQUIRED : 0,
    amputation: isPalindrome(word),
  };
}

export function isFastWord(elapsedMs: number): boolean {
  return elapsedMs < FAST_WORD_MS;
}

export function amputationPenalty(): number {
  return AMPUTATION_MS;
}

export function expectedFrom(word: string): string | null {
  return lastLetter(word);
}
