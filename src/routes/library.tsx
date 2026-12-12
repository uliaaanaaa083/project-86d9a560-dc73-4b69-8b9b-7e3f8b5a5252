import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Search } from "lucide-react";
import { useState } from "react";
import { PercentBadge } from "@/components/flashcards/PercentBadge";
import { ScreenHeader, iconButtonClass } from "@/components/flashcards/ScreenHeader";
import { useModules } from "@/hooks/use-modules";
import { modulePercent, termsLabel } from "@/lib/flashcards";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/library")({
  head: () => pageHead("Бібліотека — Картки", "Усі ваші модулі з картками та прогресом вивчення."),
  component: Library,
});

function Library() {
  const modules = useModules();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = (modules ?? []).filter((m) => m.title.toLowerCase().includes(q));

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
            <li key={m.id}>
              <Link
                to="/module/$id"
                params={{ id: m.id }}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-card p-5 transition-colors hover:border-foreground/40"
              >
                <span className="min-w-0">
                  <span className="block truncate text-base font-semibold">{m.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    Автор: Ви · {termsLabel(m.cards.length)}
                  </span>
                </span>
                <PercentBadge value={modulePercent(m)} />
              </Link>
            </li>
          ))}
        </ul>
        {modules !== null && shown.length === 0 ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {q ? "Нічого не знайдено." : "Модулів ще немає."}
          </p>
        ) : null}
      </div>
    </main>
  );
}
