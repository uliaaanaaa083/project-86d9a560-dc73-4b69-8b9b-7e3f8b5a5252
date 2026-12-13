import { useSyncExternalStore } from "react";
import { seedStudyDates, toDateKey } from "@/lib/streak";

const STORAGE_KEY = "flashcards.studyDates.v1";

let cache: string[] | null = null;
const listeners = new Set<() => void>();

function persist(dates: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dates));
  } catch {
    // Storage full or blocked: the days still count for this visit.
  }
}

function read(): string[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (Array.isArray(parsed)) cache = parsed.filter((d): d is string => typeof d === "string");
  } catch {
    cache = null;
  }
  if (!cache) {
    cache = seedStudyDates(toDateKey(new Date()));
    persist(cache);
  }
  return cache;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Days with study activity (YYYY-MM-DD) from this device; null until the page has loaded in the browser. */
export function useStudyDates(): string[] | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Counts today as a study day; call it on every study or test answer. */
export function logStudyDay() {
  const today = toDateKey(new Date());
  const dates = read();
  if (dates.includes(today)) return;
  cache = [...dates, today].sort();
  persist(cache);
  listeners.forEach((listener) => listener());
}
