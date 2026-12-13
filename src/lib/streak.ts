/** Study days are local calendar dates written as YYYY-MM-DD. */

const pad = (n: number) => String(n).padStart(2, "0");

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parts(key: string): { year: number; month: number; day: number } {
  const [year, month, day] = key.split("-").map(Number);
  return { year: year ?? 1970, month: (month ?? 1) - 1, day: day ?? 1 };
}

export function shiftDateKey(key: string, days: number): string {
  const { year, month, day } = parts(key);
  return toDateKey(new Date(year, month, day + days));
}

/** Days studied in a row, counted back from today, or from yesterday when today is not studied yet. */
export function streakDays(studyDates: string[], today: string): number {
  const studied = new Set(studyDates);
  let cursor = studied.has(today) ? today : shiftDateKey(today, -1);
  let count = 0;
  while (studied.has(cursor)) {
    count += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return count;
}

function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function daysLabel(days: number): string {
  return `${days} ${plural(days, "день", "дні", "днів")}`;
}

/** Whole weeks read as weeks ("1 тиждень", "2 тижні"); every other count reads as days. */
export function streakLabel(days: number): string {
  if (days > 0 && days % 7 === 0) {
    const weeks = days / 7;
    return `${weeks} ${plural(weeks, "тиждень", "тижні", "тижнів")}`;
  }
  return daysLabel(days);
}

export const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];

const MONTHS = [
  "Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень",
  "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень",
];
const MONTHS_GENITIVE = [
  "січня", "лютого", "березня", "квітня", "травня", "червня",
  "липня", "серпня", "вересня", "жовтня", "листопада", "грудня",
];

export function monthTitle(year: number, month: number): string {
  return `${MONTHS[month] ?? ""} ${year}`;
}

/** Cells of a month laid out in Monday-first weeks; null marks an empty cell before the 1st. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: days }, (_, i) => `${year}-${pad(month + 1)}-${pad(i + 1)}`),
  ];
}

export function dayNumber(key: string): number {
  return parts(key).day;
}

export function dayName(key: string): string {
  const { month, day } = parts(key);
  return `${day} ${MONTHS_GENITIVE[month] ?? ""}`;
}

export function dayCaption(key: string, studied: boolean): string {
  return `${dayName(key)} — ${studied ? "день занять" : "ще не займалися"}`;
}

/** First-run sample: three days in a row up to yesterday plus a few earlier days. */
export function seedStudyDates(today: string): string[] {
  return [12, 9, 6, 5, 3, 2, 1].map((ago) => shiftDateKey(today, -ago));
}
