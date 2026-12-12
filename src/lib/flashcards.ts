export type Flashcard = { id: string; term: string; definition: string; known: boolean };
export type StudyModule = { id: string; title: string; cards: Flashcard[]; updatedAt: number };
export type TermPair = { term: string; definition: string };

/** Share of cards marked "Знаю", as a whole percent. */
export function modulePercent(module: Pick<StudyModule, "cards">): number {
  if (module.cards.length === 0) return 0;
  const known = module.cards.filter((c) => c.known).length;
  return Math.round((known / module.cards.length) * 100);
}

export function termsLabel(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} термін`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} терміни`;
  return `${count} термінів`;
}

/** Reads lines written as "word - translation"; lines without both parts are skipped. */
export function parseBulk(text: string): TermPair[] {
  const pairs: TermPair[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const match = /^(.+?)\s+[-–—]\s+(.+)$/.exec(line) ?? /^([^-–—]+)[-–—](.+)$/.exec(line);
    const term = match?.[1]?.trim();
    const definition = match?.[2]?.trim();
    if (term && definition) pairs.push({ term, definition });
  }
  return pairs;
}

function seed(
  id: string,
  title: string,
  updatedAt: number,
  knownCount: number,
  pairs: [string, string][],
): StudyModule {
  return {
    id,
    title,
    updatedAt,
    cards: pairs.map(([term, definition], i) => ({
      id: `${id}-${i + 1}`,
      term,
      definition,
      known: i < knownCount,
    })),
  };
}

export function seedModules(): StudyModule[] {
  return [
    seed("m1", "Їжа та напої", 4, 14, [
      ["Apple", "Яблуко"],
      ["Bread", "Хліб"],
      ["Cheese", "Сир"],
      ["Water", "Вода"],
      ["Milk", "Молоко"],
      ["Butter", "Масло"],
      ["Egg", "Яйце"],
      ["Honey", "Мед"],
      ["Soup", "Суп"],
      ["Tea", "Чай"],
      ["Coffee", "Кава"],
      ["Sugar", "Цукор"],
      ["Salt", "Сіль"],
      ["Strawberry", "Полуниця"],
      ["Mushroom", "Гриб"],
    ]),
    seed("m2", "Подорожі", 3, 8, [
      ["Airport", "Аеропорт"],
      ["Ticket", "Квиток"],
      ["Luggage", "Багаж"],
      ["Passport", "Паспорт"],
      ["Journey", "Подорож"],
      ["Train", "Потяг"],
      ["Map", "Мапа"],
      ["Border", "Кордон"],
      ["Departure", "Відправлення"],
      ["Arrival", "Прибуття"],
      ["Hotel", "Готель"],
      ["Guide", "Екскурсовод"],
    ]),
    seed("m3", "Дім і побут", 2, 4, [
      ["Kitchen", "Кухня"],
      ["Window", "Вікно"],
      ["Door", "Двері"],
      ["Chair", "Стілець"],
      ["Blanket", "Ковдра"],
      ["Mirror", "Дзеркало"],
      ["Shelf", "Полиця"],
      ["Stairs", "Сходи"],
      ["Roof", "Дах"],
      ["Pillow", "Подушка"],
    ]),
    seed("m4", "Почуття", 1, 2, [
      ["Joy", "Радість"],
      ["Fear", "Страх"],
      ["Hope", "Надія"],
      ["Anger", "Гнів"],
      ["Surprise", "Здивування"],
      ["Calm", "Спокій"],
      ["Pride", "Гордість"],
      ["Sadness", "Сум"],
      ["Tenderness", "Ніжність"],
      ["Gratitude", "Вдячність"],
      ["Curiosity", "Цікавість"],
      ["Love", "Любов"],
    ]),
  ];
}

/** Where a module was opened from; decides where its back arrow leads. Library is the default. */
export type ModuleOrigin = { from?: "home" };

export function parseOrigin(search: Record<string, unknown>): ModuleOrigin {
  return search["from"] === "home" ? { from: "home" } : {};
}

export function moduleBackTarget(origin: ModuleOrigin): "/" | "/library" {
  return origin.from === "home" ? "/" : "/library";
}

/** Chosen modules that still exist; choosing none or every module means "no filter". */
export function activeFilterIds(modules: Pick<StudyModule, "id">[], selected: string[]): string[] {
  const kept = modules.map((m) => m.id).filter((id) => selected.includes(id));
  return kept.length === modules.length ? [] : kept;
}

/** Modules the featured card may pull words from: the chosen ones, or all when none is chosen. */
export function featuredModules<T extends Pick<StudyModule, "id">>(modules: T[], selected: string[]): T[] {
  const ids = activeFilterIds(modules, selected);
  return ids.length === 0 ? modules : modules.filter((m) => ids.includes(m.id));
}

/** Splits modules into Home pages of up to `size` (a 2x2 grid by default). */
export function pageModules<T>(items: T[], size = 4): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) pages.push(items.slice(i, i + size));
  return pages;
}

export type TestDirection = "term-to-definition" | "definition-to-term";
export type TestMode = TestDirection | "mixed";
export type TestQuestion = { cardId: string; direction: TestDirection; prompt: string; expected: string };

export const testDirectionLabel: Record<TestDirection, string> = {
  "term-to-definition": "Термін → Значення",
  "definition-to-term": "Значення → Термін",
};

/** A typed answer counts when it matches ignoring letter case and spaces around it. */
export function isAnswerCorrect(answer: string, expected: string): boolean {
  const normalize = (value: string) => value.trim().toLocaleLowerCase();
  return normalize(answer) === normalize(expected);
}

/** One question per card; "mixed" picks the direction at random for each question. */
export function buildTestQuestions(
  cards: Pick<Flashcard, "id" | "term" | "definition">[],
  mode: TestMode,
  random: () => number = Math.random,
): TestQuestion[] {
  return cards.map((card) => {
    const direction: TestDirection =
      mode === "mixed" ? (random() < 0.5 ? "term-to-definition" : "definition-to-term") : mode;
    return direction === "term-to-definition"
      ? { cardId: card.id, direction, prompt: card.term, expected: card.definition }
      : { cardId: card.id, direction, prompt: card.definition, expected: card.term };
  });
}
