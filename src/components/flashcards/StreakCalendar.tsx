import { Check, ChevronLeft, ChevronRight, Flame } from "lucide-react";
import { useState } from "react";
import { logStudyDay } from "@/hooks/use-study-dates";
import {
  WEEKDAYS,
  dayCaption,
  dayName,
  dayNumber,
  daysLabel,
  monthGrid,
  monthTitle,
  streakDays,
  streakLabel,
  toDateKey,
} from "@/lib/streak";

const navButton = "inline-flex size-10 items-center justify-center rounded-full border border-border bg-background";

/** Render only in the browser (after study dates have loaded): it reads today's date. */
export function StreakCalendar({ studyDates }: { studyDates: string[] }) {
  const today = toDateKey(new Date());
  const [view, setView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selected, setSelected] = useState(today);

  const studied = new Set(studyDates);
  const streak = streakDays(studyDates, today);
  const label = streakLabel(streak);
  const exact = daysLabel(streak);
  const todayDone = studied.has(today);

  const move = (step: number) =>
    setView((v) => {
      const next = new Date(v.year, v.month + step, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });

  return (
    <section className="rounded-lg border border-border bg-card px-4 py-6">
      <div className="flex flex-col items-center text-center">
        <div className="flex size-16 items-center justify-center rounded-full border border-border bg-background">
          <Flame className="size-8" strokeWidth={1.4} />
        </div>
        <p className="mt-3 font-serif text-3xl font-semibold" data-testid="streak-label">
          {label}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {streak === 0 ? "Серія ще не почалася" : label === exact ? "поспіль" : `${exact} поспіль`}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
        <button type="button" aria-label="Попередній місяць" className={navButton} onClick={() => move(-1)}>
          <ChevronLeft className="size-5" strokeWidth={1.8} />
        </button>
        <p className="truncate text-center text-base font-semibold" aria-live="polite">
          {monthTitle(view.year, view.month)}
        </p>
        <button type="button" aria-label="Наступний місяць" className={navButton} onClick={() => move(1)}>
          <ChevronRight className="size-5" strokeWidth={1.8} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} className="pb-1 text-xs font-medium text-muted-foreground">
            {day}
          </span>
        ))}
        {monthGrid(view.year, view.month).map((key, i) => {
          if (!key) return <span key={`blank-${i}`} />;
          const isStudied = studied.has(key);
          const isToday = key === today;
          return (
            <button
              key={key}
              type="button"
              aria-label={`${dayName(key)}, ${isStudied ? "день занять" : "без занять"}${isToday ? ", сьогодні" : ""}`}
              aria-pressed={key === selected}
              aria-current={isToday ? "date" : undefined}
              data-studied={isStudied}
              onClick={() => setSelected(key)}
              className={`mx-auto inline-flex size-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                isStudied ? "bg-primary text-primary-foreground" : "hover:bg-background"
              } ${isToday ? "outline-2 outline-offset-2 outline-foreground" : ""} ${
                key === selected && !isToday ? "outline-1 outline-offset-2 outline-border" : ""
              }`}
            >
              {dayNumber(key)}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-center text-sm font-medium" aria-live="polite" data-testid="day-caption">
        {dayCaption(selected, studied.has(selected))}
      </p>

      <button
        type="button"
        disabled={todayDone}
        onClick={() => {
          logStudyDay();
          const now = new Date();
          setView({ year: now.getFullYear(), month: now.getMonth() });
          setSelected(today);
        }}
        className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-background text-sm font-semibold disabled:opacity-70"
      >
        {todayDone ? (
          <>
            <Check className="size-4" strokeWidth={2} />
            Сьогоднішній день зараховано
          </>
        ) : (
          "Зарахувати сьогоднішній день"
        )}
      </button>
    </section>
  );
}
