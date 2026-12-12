import { useSyncExternalStore } from "react";

const STORAGE_KEY = "flashcards.featuredModules.v1";
const EMPTY: string[] = [];

let cache: string[] | null = null;
const listeners = new Set<() => void>();

function read(): string[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    cache = Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Ids of the modules chosen for the featured card on Home; empty means all modules. */
export function useFeaturedFilter(): string[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function setFeaturedFilter(ids: string[]) {
  cache = ids;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Storage full or blocked: the choice still holds for this visit.
  }
  listeners.forEach((listener) => listener());
}
