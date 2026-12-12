import { createFileRoute, Link } from "@tanstack/react-router";
import { MoreHorizontal, Search } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PercentBadge } from "@/components/flashcards/PercentBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useModules } from "@/hooks/use-modules";
import { modulePercent, type StudyModule } from "@/lib/flashcards";
import { pageHead } from "@/lib/seo";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Картки — вивчення слів",
      "Флеш-картки для вивчення іноземних слів: швидке повторення та ваші останні модулі.",
    ),
  component: Index,
});

type FeaturedPick = { moduleId: string; cardId: string };

function Featured({ modules }: { modules: StudyModule[] }) {
  const [picks, setPicks] = useState<FeaturedPick[]>([]);
  const [active, setActive] = useState(0);
  const scroller = useRef<HTMLDivElement | null>(null);

  const shuffle = useCallback(() => {
    const all = modules.flatMap((m) => m.cards.map((c) => ({ moduleId: m.id, cardId: c.id })));
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const a = all[i];
      const b = all[j];
      if (a && b) {
        all[i] = b;
        all[j] = a;
      }
    }
    setPicks(all.slice(0, 4));
    setActive(0);
    scroller.current?.scrollTo({ left: 0 });
  }, [modules]);

  useEffect(() => {
    if (picks.length === 0) shuffle();
  }, [picks.length, shuffle]);

  const items = picks.flatMap((pick) => {
    const module = modules.find((m) => m.id === pick.moduleId);
    const card = module?.cards.find((c) => c.id === pick.cardId);
    return module && card ? [{ module, card }] : [];
  });

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Додайте перший модуль, щоб повторювати слова тут.
      </div>
    );
  }

  const goTo = (index: number) => {
    const el = scroller.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  };

  return (
    <section aria-label="Швидке повторення">
      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          setActive(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
        }}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
      >
        {items.map(({ module, card }) => (
          <div key={card.id} className="w-full shrink-0 snap-center">
            <div className="relative flex min-h-56 flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-10 text-center">
              <span className="absolute left-5 top-4 max-w-[60%] truncate text-xs font-medium text-muted-foreground">
                {module.title}
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Меню картки"
                  className="absolute right-3 top-2 inline-flex size-10 items-center justify-center rounded-full outline-hidden hover:bg-primary/40"
                >
                  <MoreHorizontal className="size-5" strokeWidth={1.8} />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-xl border-border shadow-none">
                  <DropdownMenuItem asChild>
                    <Link to="/module/$id" params={{ id: module.id }} search={{ from: "home" }}>
                      Перейти до модуля
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={shuffle}>Показати інші слова</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <p className="break-words font-serif text-4xl font-semibold leading-tight">{card.term}</p>
              <p className="mt-3 text-lg text-muted-foreground">{card.definition}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-1">
        {items.map(({ card }, i) => (
          <button
            key={card.id}
            type="button"
            aria-label={`Картка ${i + 1}`}
            aria-current={i === active}
            onClick={() => goTo(i)}
            className="inline-flex size-6 items-center justify-center"
          >
            <span
              className={`size-2 rounded-full border border-foreground transition-colors ${i === active ? "bg-foreground" : "bg-transparent"}`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

function ModuleTile({ module }: { module: StudyModule }) {
  return (
    <Link
      to="/module/$id"
      params={{ id: module.id }}
      search={{ from: "home" }}
      className="flex min-h-32 flex-col rounded-lg border border-border bg-card p-4 transition-colors hover:border-foreground/40"
    >
      <span className="line-clamp-2 font-semibold leading-snug">{module.title}</span>
      <span className="mt-1 text-xs text-muted-foreground">Автор: Ви</span>
      <span className="mt-auto pt-3">
        <PercentBadge value={modulePercent(module)} />
      </span>
    </Link>
  );
}

function Index() {
  const modules = useModules();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const sorted = modules ? [...modules].sort((a, b) => b.updatedAt - a.updatedAt) : [];
  const shown = q
    ? sorted.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.cards.some((c) => c.term.toLowerCase().includes(q) || c.definition.toLowerCase().includes(q)),
      )
    : sorted.slice(0, 4);

  return (
    <main className="px-5 pb-28 pt-5">
      <div className="flex items-center gap-3">
        <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-full border border-border bg-card px-4">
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
        <Link
          to="/profile"
          aria-label="Профіль"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-primary text-lg font-semibold text-primary-foreground"
        >
          У
        </Link>
      </div>

      {modules === null ? (
        <div className="mt-6 space-y-6" aria-hidden>
          <div className="h-56 rounded-lg border border-border bg-card" />
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded-lg border border-border bg-card" />
            ))}
          </div>
        </div>
      ) : (
        <>
          {q ? null : (
            <div className="mt-6">
              <Featured modules={modules} />
            </div>
          )}
          <h2 className="mb-3 mt-6 text-lg font-semibold">{q ? "Результати пошуку" : "Останні модулі"}</h2>
          {shown.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {shown.map((m) => (
                <ModuleTile key={m.id} module={m} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {q ? "Нічого не знайдено." : "Модулів ще немає — створіть перший."}
            </p>
          )}
        </>
      )}
    </main>
  );
}
