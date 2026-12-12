import { describe, expect, it } from "vitest";
import {
  activeFilterIds,
  featuredModules,
  moduleBackTarget,
  modulePercent,
  pageModules,
  parseBulk,
  parseOrigin,
  seedModules,
  termsLabel,
} from "@/lib/flashcards";

const card = (known: boolean, i: number) => ({ id: `c${i}`, term: "a", definition: "б", known });

describe("module completion", () => {
  it("is the share of cards marked as known", () => {
    const cards = Array.from({ length: 10 }, (_, i) => card(i < 3, i));
    expect(modulePercent({ cards })).toBe(30);
  });

  it("is 0 for a module without cards", () => {
    expect(modulePercent({ cards: [] })).toBe(0);
  });
});

describe("bulk import", () => {
  it("reads 'word - translation' lines and skips the rest", () => {
    expect(parseBulk("Apple - Яблуко\n\nno separator\nWell-being — Добробут\n - \n")).toEqual([
      { term: "Apple", definition: "Яблуко" },
      { term: "Well-being", definition: "Добробут" },
    ]);
  });
});

describe("term count wording", () => {
  it("follows Ukrainian plural forms", () => {
    expect([1, 3, 5, 11, 22, 45].map(termsLabel)).toEqual([
      "1 термін",
      "3 терміни",
      "5 термінів",
      "11 термінів",
      "22 терміни",
      "45 термінів",
    ]);
  });
});

describe("sample data", () => {
  it("starts with 4 modules", () => {
    expect(seedModules()).toHaveLength(4);
  });
});

describe("back arrow from a module", () => {
  it("returns to Home when the module was opened from Home", () => {
    expect(moduleBackTarget(parseOrigin({ from: "home" }))).toBe("/");
  });

  it("returns to the Library when opened from the Library or by a direct link", () => {
    expect(moduleBackTarget(parseOrigin({}))).toBe("/library");
    expect(moduleBackTarget(parseOrigin({ from: "anything" }))).toBe("/library");
  });
});

describe("featured card module filter", () => {
  const modules = [{ id: "m1" }, { id: "m2" }, { id: "m3" }, { id: "m4" }];

  it("pulls words only from the selected modules", () => {
    expect(featuredModules(modules, ["m1", "m4"])).toEqual([{ id: "m1" }, { id: "m4" }]);
    expect(activeFilterIds(modules, ["m1", "m4"])).toHaveLength(2);
  });

  it("falls back to all modules when none is selected", () => {
    expect(featuredModules(modules, [])).toEqual(modules);
    expect(featuredModules(modules, ["deleted"])).toEqual(modules);
    expect(activeFilterIds(modules, ["deleted"])).toEqual([]);
  });
});

describe("home module pages", () => {
  it("groups modules into pages of up to 4", () => {
    const nine = Array.from({ length: 9 }, (_, i) => i + 1);
    expect(pageModules(nine)).toEqual([[1, 2, 3, 4], [5, 6, 7, 8], [9]]);
    expect(pageModules([])).toEqual([]);
  });
});
