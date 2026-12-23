import type { Example, Word } from "./types.ts";

const TOKEN_RE = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g;

const OFFENSIVE = /\b(fuck\w*|shit\w*|bitch|cunt|nigger|faggot|fags?|whore\w*|slut\w*|dick|cock|pussy|damn|hell|joder|jodid\w*|jod[aeo]\w*|coño\w*|mierda\w*|put[oa]s?|putita\w*|pendejo\w*|pendeja\w*|cabr[oó]n\w*|gilipollas|maric[oó]n\w*|chinga\w*|verga\w*|polla|follar|follad\w*|carajo|cojones|diablos|hijueputa|hijoputa)\b/i;

export function isOffensiveExample(example: Example | undefined | null): boolean {
  if (!example) return false;
  return OFFENSIVE.test(`${example.es} ${example.en}`);
}

export function exampleWordCount(text: string): number {
  return text.match(TOKEN_RE)?.length ?? 0;
}

/** A Wiktionary line is shown as-is only when it already reads like a short sentence. */
export function isSentenceExample(example: Example | undefined | null): boolean {
  if (!example?.es || !example.en) return false;
  if (/\bX\b/.test(example.es)) return false;
  if (isOffensiveExample(example)) return false;
  const count = exampleWordCount(example.es);
  const trimmed = example.es.trim();
  if (count >= 2 && /[.!?…]$/.test(trimmed)) return true;
  return count >= 5;
}

export function pickExample(word: Word, tatoeba: Example | undefined): Example | undefined {
  if (isSentenceExample(word.example)) return word.example;
  if (tatoeba?.es && tatoeba.en && !isOffensiveExample(tatoeba)) return tatoeba;
  if (word.example && !isOffensiveExample(word.example)) return word.example;
  return undefined;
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
