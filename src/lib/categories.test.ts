import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { categoriesFor, WORD_CATEGORIES, wordsInCategory } from "./categories.ts";
import type { Word } from "./types.ts";

const words = JSON.parse(readFileSync(new URL("../../public/data/words.json", import.meta.url), "utf8")) as Word[];
const byLemma = new Map(words.map((word) => [word.lemma, word]));

function cats(lemma: string): string[] {
  const word = byLemma.get(lemma);
  expect(word, lemma).toBeTruthy();
  return categoriesFor(word!);
}

describe("word categories", () => {
  it("puts everyday lemmas in the categories Chase asked for", () => {
    expect(cats("perro")).toContain("animals");
    expect(cats("ciudad")).toContain("places");
    expect(cats("mesa")).toEqual(expect.arrayContaining(["home"]));
    expect(cats("madre")).toEqual(expect.arrayContaining(["family", "people"]));
    expect(cats("pan")).toContain("food");
    expect(cats("mano")).toContain("body");
    expect(cats("zapato")).toContain("clothing");
    expect(cats("árbol")).toContain("nature");
    expect(cats("casa")).toEqual(expect.arrayContaining(["home", "places"]));
    expect(cats("médico")).toEqual(expect.arrayContaining(["work", "health"]));
    expect(cats("comer")).toContain("actions");
    expect(cats("rojo")).toContain("describing");
    expect(cats("ayer")).toContain("time");
    expect(cats("dos")).toContain("numbers");
    expect(cats("el")).toContain("small");
  });

  it("covers the frequency deck instead of only the handmade themes", () => {
    for (const category of WORD_CATEGORIES) {
      const count = wordsInCategory(words, category.id).length;
      expect(count, category.id).toBeGreaterThan(12);
    }
    expect(wordsInCategory(words, "animals").length).toBeGreaterThan(30);
    expect(wordsInCategory(words, "actions").length).toBeGreaterThan(800);
    expect(wordsInCategory(words, "things").length).toBeGreaterThan(40);
    expect(wordsInCategory(words, "things").length).toBeLessThan(800);
    expect(categoriesFor(byLemma.get("soportar")!)).not.toContain("animals");
    expect(categoriesFor(byLemma.get("pienso")!)).not.toContain("animals");
    expect(categoriesFor(byLemma.get("cobarde")!)).not.toContain("animals");
    expect(categoriesFor(byLemma.get("eso")!)).not.toContain("things");
    expect(categoriesFor(byLemma.get("gato")!)).not.toContain("travel");
    expect(categoriesFor(byLemma.get("papa")!)).not.toContain("food");
    expect(categoriesFor(byLemma.get("soportar")!)).not.toContain("nature");
    expect(categoriesFor(byLemma.get("café")!)).not.toContain("places");
    expect(categoriesFor(byLemma.get("cuarto")!)).not.toContain("home");
    const covered = words.filter((word) => categoriesFor(word).length > 0).length;
    expect(covered).toBeGreaterThan(2400);
  });
});
