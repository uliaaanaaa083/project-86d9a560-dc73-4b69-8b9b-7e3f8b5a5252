import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MoreVertical, Search } from "lucide-react";
import { useState } from "react";
import { PercentBadge } from "@/components/flashcards/PercentBadge";
import { ScreenHeader, iconButtonClass } from "@/components/flashcards/ScreenHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setFeaturedFilter, useFeaturedFilter } from "@/hooks/use-featured-filter";
import { deleteModule, useModules } from "@/hooks/use-modules";
import { modulePercent, termsLabel, type StudyModule } from "@/lib/flashcards";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/library")({
  head: () => pageHead("Бібліотека — Картки", "Усі ваші модулі з картками та прогресом вивчення."),
  component: Library,
});

function Library() {
  const modules = useModules();
  const featuredFilter = useFeaturedFilter();
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState<StudyModule | null>(null);
  const q = query.trim().toLowerCase();
  const shown = (modules ?? []).filter((m) => m.title.toLowerCase().includes(q));

  const confirmDelete = () => {
    if (!toDelete) return;
    deleteModule(toDelete.id);
    // Keep the Home word filter free of the removed module.
    if (featuredFilter.includes(toDelete.id)) setFeaturedFilter(featuredFilter.filter((id) => id !== toDelete.id));
    setToDelete(null);
  };

  return (
    <main className="pb-28">
      <ScreenHeader
        back={
          <Link to="/" aria-label="Назад" className={iconButtonClass}>
            <ArrowLeft className="size-5" strokeWidth={1.8} />
          </Link>
        }
        title="Бібліотека"
      />
      <div className="px-5">
        <label className="flex h-12 items-center gap-2 rounded-full border border-border bg-card px-4">
          <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.6} />
          <input
            type="search"
            aria-label="Пошук"
            placeholder="Пошук"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base outline-hidden placeholder:text-muted-foreground"
          />
        </label>

        <ul className="mt-5 space-y-3">
          {shown.map((m) => (
            <li
              key={m.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-lg border border-border bg-card transition-colors hover:border-foreground/40"
            >
              <Link
                to="/module/$id"
                params={{ id: m.id }}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg py-5 pl-5 pr-1"
              >
                <span className="min-w-0">
                  <span className="block truncate text-base font-semibold">{m.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    Автор: Ви · {termsLabel(m.cards.length)}
                  </span>
                </span>
                <PercentBadge value={modulePercent(m)} />
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`Меню модуля «${m.title}»`}
                  className="mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full outline-hidden hover:bg-primary/40"
                >
                  <MoreVertical className="size-5" strokeWidth={1.8} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-xl border-border shadow-none">
                  <DropdownMenuItem asChild>
                    <Link to="/module/$id/edit" params={{ id: m.id }}>
                      Редагувати
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setToDelete(m)}>
                    Видалити
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
        {modules !== null && shown.length === 0 ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {q ? "Нічого не знайдено." : "Модулів ще немає."}
          </p>
        ) : null}
      </div>

      <AlertDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
      >
        <AlertDialogContent className="max-w-[calc(100%-2rem)] rounded-lg border-border bg-background shadow-none sm:max-w-[420px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити модуль?</AlertDialogTitle>
            <AlertDialogDescription>
              Модуль «{toDelete?.title}» і всі його картки буде видалено з цього пристрою. Цю дію не можна скасувати.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="h-12 rounded-full border-border bg-background shadow-none">
              Скасувати
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="h-12 rounded-full bg-destructive text-destructive-foreground shadow-none hover:bg-destructive/90"
            >
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
