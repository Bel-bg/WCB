import { describe, expect, it } from "vitest";
import { scoreWord } from "@/server/game/scoring";
import { collectEffects } from "@/server/game/effects";
import { normalizeWord, isPalindrome } from "@/lib/validation/normalize-word";

describe("word scoring", () => {
  it("gives 10 pts for a plain word", () => {
    expect(scoreWord("APPLE", 4_000)).toBe(10);
  });

  it("adds speed, length and rare letter bonuses", () => {
    expect(scoreWord("ELEPHANT", 2_000)).toBe(17);
    expect(scoreWord("BASKETBALL", 4_000)).toBe(16);
    expect(scoreWord("LEVEL", 2_000)).toBe(20);
    expect(scoreWord("EXTREMIST", 2_000)).toBe(24);
  });

  it("caps the length bonus at 10 pts", () => {
    expect(scoreWord("ABCDEFGHIJKLMNOPRST", 4_000)).toBe(20);
  });
});

describe("effects", () => {
  it("triggers shield and min length on long words", () => {
    const effects = collectEffects("ELEPHANT", 4_000);
    expect(effects.shield).toBe(true);
    expect(effects.minLength).toBe(0);
    const long = collectEffects("BASKETBALLS", 4_000);
    expect(long.minLength).toBe(5);
  });

  it("triggers freeze on a fast word", () => {
    expect(collectEffects("CAT", 1_500).freeze).toBe(true);
    expect(collectEffects("CAT", 2_500).freeze).toBe(false);
  });

  it("triggers reversal, curse and amputation", () => {
    const palindrome = collectEffects("LEVEL", 4_000);
    expect(palindrome.amputation).toBe(true);
    expect(palindrome.reversal).toBe(false);
    expect(palindrome.cursedLetter).toBe(false);
    const rare = collectEffects("QUIZ", 4_000);
    expect(rare.reversal).toBe(true);
    expect(rare.cursedLetter).toBe(true);
  });
});

describe("word normalization", () => {
  it("trims and uppercases", () => {
    expect(normalizeWord("  apple ")).toBe("APPLE");
  });

  it("detects palindromes", () => {
    expect(isPalindrome("RADAR")).toBe(true);
    expect(isPalindrome("APPLE")).toBe(false);
  });
});
