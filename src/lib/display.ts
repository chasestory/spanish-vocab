import type { Word } from "./types.ts";

const VULGAR = /\b(prostitute|whore|slut|fuck|shit|damn)\b/i;
const FALLBACK: Record<string, string> = {
  perra: "female dog",
  perro: "dog",
};

export function displayGloss(word: Word): string {
  if (FALLBACK[word.lemma]) return FALLBACK[word.lemma]!;
  const senses = word.senses.length ? word.senses : [word.gloss];
  const clean = senses.find((sense) => !VULGAR.test(sense)) ?? senses[0] ?? word.gloss;
  return clean.split(";")[0]?.trim() || word.gloss;
}
