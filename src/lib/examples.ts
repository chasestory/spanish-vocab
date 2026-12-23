import type { Example, Word } from "./types.ts";

const TOKEN_RE = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g;

export function exampleWordCount(text: string): number {
  return text.match(TOKEN_RE)?.length ?? 0;
}

/** A Wiktionary line is shown as-is only when it already reads like a short sentence. */
export function isSentenceExample(example: Example | undefined | null): boolean {
  if (!example?.es || !example.en) return false;
  if (/\bX\b/.test(example.es)) return false;
  const count = exampleWordCount(example.es);
  const trimmed = example.es.trim();
  if (count >= 2 && /[.!?…]$/.test(trimmed)) return true;
  return count >= 5;
}

export function pickExample(word: Word, tatoeba: Example | undefined): Example | undefined {
  if (isSentenceExample(word.example)) return word.example;
  if (tatoeba?.es && tatoeba.en) return tatoeba;
  return word.example;
}

export function attachExamples(words: Word[], extras: Record<string, Example>): Word[] {
  return words.map((word) => {
    const example = pickExample(word, extras[word.id]);
    return example === word.example ? word : { ...word, example };
  });
}

export function exampleSourceLabel(example: Example | undefined): string {
  if (!example) return "";
  if (example.source === "tatoeba") return "Tatoeba";
  if (example.source === "wiktionary") return "Wiktionary";
  return "";
}
