import { useSyncExternalStore } from "react";
import { seedModules, type StudyModule } from "@/lib/flashcards";

const STORAGE_KEY = "flashcards.modules.v1";

let cache: StudyModule[] | null = null;
const listeners = new Set<() => void>();

function persist(modules: StudyModule[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(modules));
  } catch {
    // Storage full or blocked: the app keeps working for this visit.
  }
}

function read(): StudyModule[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) cache = parsed as StudyModule[];
  } catch {
    cache = null;
  }
  if (!cache) {
    cache = seedModules();
    persist(cache);
  }
  return cache;
}

function write(modules: StudyModule[]) {
  cache = modules;
  persist(modules);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Modules from this device; null until the page has loaded in the browser. */
export function useModules(): StudyModule[] | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function saveModule(input: {
  id: string | null;
  title: string;
  cards: { id: string | null; term: string; definition: string; known: boolean }[];
}): string {
  const id = input.id ?? newId();
  const module: StudyModule = {
    id,
    title: input.title.trim(),
    updatedAt: Date.now(),
    cards: input.cards.map((c) => ({
      id: c.id ?? newId(),
      term: c.term,
      definition: c.definition,
      known: c.known,
    })),
  };
  const list = read();
  write(list.some((m) => m.id === id) ? list.map((m) => (m.id === id ? module : m)) : [module, ...list]);
  return id;
}

export function setCardKnown(moduleId: string, cardId: string, known: boolean) {
  write(
    read().map((m) =>
      m.id === moduleId
        ? {
            ...m,
            updatedAt: Date.now(),
            cards: m.cards.map((c) => (c.id === cardId ? { ...c, known } : c)),
          }
        : m,
    ),
  );
}

export function deleteModule(id: string) {
  write(read().filter((m) => m.id !== id));
}
