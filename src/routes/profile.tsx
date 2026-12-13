import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Bell, ChevronRight, Settings } from "lucide-react";
import { useState } from "react";
import { InfoDialog } from "@/components/flashcards/InfoDialog";
import { ScreenHeader, iconButtonClass } from "@/components/flashcards/ScreenHeader";
import { StreakCalendar } from "@/components/flashcards/StreakCalendar";
import { useStudyDates } from "@/hooks/use-study-dates";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("Профіль — Картки", "Ваш профіль, налаштування та досягнення у вивченні слів."),
  component: Profile,
});

const wideButton =
  "flex h-14 w-full items-center gap-3 rounded-full border border-border bg-card px-5 text-base font-medium transition-colors hover:border-foreground/40";

function Profile() {
  const [dialog, setDialog] = useState<"settings" | "notifications" | null>(null);
  const studyDates = useStudyDates();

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
        {studyDates === null ? (
          <div className="h-96 rounded-lg border border-border bg-card" aria-hidden />
        ) : (
          <StreakCalendar studyDates={studyDates} />
        )}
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
