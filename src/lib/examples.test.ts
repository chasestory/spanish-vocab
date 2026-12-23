import { describe, expect, it } from "vitest";
import { attachExamples, isSentenceExample, pickExample } from "./examples.ts";
import type { Word } from "./types.ts";

const base: Word = {
  id: "casa",
  lemma: "casa",
  rank: 92,
  freq: 1,
  pos: "noun",
  gloss: "house",
  senses: ["house"],
  gender: "f",
  article: "la",
};

describe("example sentences", () => {
  it("treats short Wiktionary fragments as incomplete", () => {
    expect(isSentenceExample({ es: "perro callejero", en: "stray dog", source: "wiktionary" })).toBe(false);
    expect(isSentenceExample({ es: "X me la come", en: "vulgar", source: "wiktionary" })).toBe(false);
    expect(isSentenceExample({ es: "Tenemos hambre.", en: "We are hungry.", source: "wiktionary" })).toBe(true);
    expect(isSentenceExample({ es: "Está durmiendo.", en: "He's sleeping.", source: "wiktionary" })).toBe(true);
    expect(isSentenceExample({ es: "Cierra la puta puerta.", en: "Close the fucking door.", source: "wiktionary" })).toBe(false);
  });

  it("does not fall back to an offensive example", () => {
    const wiki: Word = { ...base, example: { es: "Cierra la puta puerta.", en: "Close the fucking door.", source: "wiktionary" } };
    expect(pickExample(wiki, undefined)).toBeUndefined();
    expect(pickExample(base, { es: "Me has jodido la vida.", en: "You fucked up my life.", source: "tatoeba" })).toBeUndefined();
  });

  it("prefers a Wiktionary sentence and otherwise uses Tatoeba", () => {
    const wiki: Word = { ...base, example: { es: "Viven en la ciudad.", en: "They live in the city.", source: "wiktionary" } };
    const tatoeba = { es: "La casa es grande.", en: "The house is big.", source: "tatoeba" };
    expect(pickExample(wiki, tatoeba)?.source).toBe("wiktionary");
    expect(pickExample(base, tatoeba)?.es).toBe("La casa es grande.");
    const attached = attachExamples([{ ...base, example: { es: "la casa", en: "the house", source: "wiktionary" } }], { casa: tatoeba });
    expect(attached[0]?.example?.source).toBe("tatoeba");
  });
});
