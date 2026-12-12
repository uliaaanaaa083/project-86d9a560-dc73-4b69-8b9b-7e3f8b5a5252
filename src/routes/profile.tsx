import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Bell, ChevronRight, Flame, Settings } from "lucide-react";
import { useState } from "react";
import { InfoDialog } from "@/components/flashcards/InfoDialog";
import { ScreenHeader, iconButtonClass } from "@/components/flashcards/ScreenHeader";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("Профіль — Картки", "Ваш профіль, налаштування та досягнення у вивченні слів."),
  component: Profile,
});

const week: { day: string; date: number; active: boolean }[] = [
  { day: "П", date: 6, active: false },
  { day: "В", date: 7, active: true },
  { day: "С", date: 8, active: false },
  { day: "Чт", date: 9, active: true },
  { day: "Пт", date: 10, active: false },
  { day: "Сб", date: 11, active: true },
  { day: "Нд", date: 12, active: false },
];

const wideButton =
  "flex h-14 w-full items-center gap-3 rounded-full border border-border bg-card px-5 text-base font-medium transition-colors hover:border-foreground/40";

function Profile() {
  const [dialog, setDialog] = useState<"settings" | "notifications" | null>(null);

  return (
    <main className="pb-10">
      <ScreenHeader
        back={
          <Link to="/" aria-label="Назад" className={iconButtonClass}>
            <ArrowLeft className="size-5" strokeWidth={1.8} />
          </Link>
        }
        title="Профіль"
      />
      <div className="px-5">
        <div className="mx-auto mt-4 flex size-28 items-center justify-center rounded-full border border-border bg-primary font-serif text-5xl font-semibold text-primary-foreground">
          У
        </div>

        <div className="mt-8 space-y-3">
          <button type="button" className={wideButton} onClick={() => setDialog("settings")}>
            <Settings className="size-5" strokeWidth={1.6} />
            <span className="flex-1 text-left">Налаштування</span>
            <ChevronRight className="size-5 text-muted-foreground" strokeWidth={1.6} />
          </button>
          <button type="button" className={wideButton} onClick={() => setDialog("notifications")}>
            <Bell className="size-5" strokeWidth={1.6} />
            <span className="flex-1 text-left">Сповіщення</span>
            <ChevronRight className="size-5 text-muted-foreground" strokeWidth={1.6} />
          </button>
        </div>

        <h2 className="mb-3 mt-8 text-lg font-semibold">Досягнення</h2>
        <section className="rounded-lg border border-border bg-card px-4 py-7 text-center">
          <p className="font-serif text-3xl font-semibold">1 тиждень</p>
          <div className="mx-auto mt-5 flex size-20 items-center justify-center rounded-full border border-border bg-background">
            <Flame className="size-10" strokeWidth={1.4} />
          </div>
          <ol className="mt-6 grid grid-cols-7 gap-1">
            {week.map((d) => (
              <li key={d.date} className="flex flex-col items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">{d.day}</span>
                <span
                  aria-label={d.active ? `${d.date}, заняття було` : `${d.date}`}
                  className={`inline-flex size-9 items-center justify-center rounded-full text-sm font-semibold ${d.active ? "bg-primary text-primary-foreground" : ""}`}
                >
                  {d.date}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <InfoDialog
        open={dialog === "settings"}
        onOpenChange={(open) => setDialog(open ? "settings" : null)}
        title="Налаштування"
        description="Тут згодом з’являться налаштування профілю та застосунку."
      />
      <InfoDialog
        open={dialog === "notifications"}
        onOpenChange={(open) => setDialog(open ? "notifications" : null)}
        title="Сповіщення"
        description="Нових сповіщень поки немає."
      />
    </main>
  );
}
