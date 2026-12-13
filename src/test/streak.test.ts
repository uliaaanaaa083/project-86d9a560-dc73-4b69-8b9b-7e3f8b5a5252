import { describe, expect, it } from "vitest";
import {
  dayCaption,
  monthGrid,
  seedStudyDates,
  shiftDateKey,
  streakDays,
  streakLabel,
  toDateKey,
} from "@/lib/streak";

describe("study streak", () => {
  const today = "2026-12-13";

  it("counts consecutive days ending today", () => {
    expect(streakDays(["2026-12-11", "2026-12-12", "2026-12-13"], today)).toBe(3);
  });

  it("still counts a streak that ended yesterday", () => {
    expect(streakDays(["2026-12-09", "2026-12-11", "2026-12-12"], today)).toBe(2);
  });

  it("is 0 when neither today nor yesterday was studied", () => {
    expect(streakDays(["2026-12-10", "2026-12-11"], today)).toBe(0);
    expect(streakDays([], today)).toBe(0);
  });

  it("runs across a month boundary", () => {
    expect(streakDays(["2026-11-30", "2026-12-01"], "2026-12-01")).toBe(2);
  });
});

describe("streak wording", () => {
  it("reads naturally in Ukrainian", () => {
    expect(streakLabel(0)).toBe("0 днів");
    expect(streakLabel(1)).toBe("1 день");
    expect([2, 3, 4].map(streakLabel)).toEqual(["2 дні", "3 дні", "4 дні"]);
    expect([5, 6].map(streakLabel)).toEqual(["5 днів", "6 днів"]);
    expect(streakLabel(7)).toBe("1 тиждень");
    expect(streakLabel(14)).toBe("2 тижні");
    expect(streakLabel(35)).toBe("5 тижнів");
    expect(streakLabel(9)).toBe("9 днів");
    expect(streakLabel(22)).toBe("22 дні");
  });
});

describe("calendar", () => {
  it("starts weeks on Monday", () => {
    // 1 December 2026 is a Tuesday: one empty cell, then 31 days.
    const grid = monthGrid(2026, 11);
    expect(grid.slice(0, 2)).toEqual([null, "2026-12-01"]);
    expect(grid).toHaveLength(32);
    // 1 November 2026 is a Sunday: six empty cells.
    expect(monthGrid(2026, 10).indexOf("2026-11-01")).toBe(6);
  });

  it("writes dates as local YYYY-MM-DD and shifts them by days", () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(shiftDateKey("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("captions a day by whether it was studied", () => {
    expect(dayCaption("2026-12-12", true)).toBe("12 грудня — день занять");
    expect(dayCaption("2026-12-13", false)).toBe("13 грудня — ще не займалися");
  });

  it("seeds recent days including yesterday", () => {
    const seeded = seedStudyDates("2026-12-13");
    expect(seeded).toContain("2026-12-12");
    expect(streakDays(seeded, "2026-12-13")).toBe(3);
  });
});
