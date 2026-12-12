import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Layers, Pencil, PenLine } from "lucide-react";
import { ModuleMissing } from "@/components/flashcards/ModuleMissing";
import { PercentBadge } from "@/components/flashcards/PercentBadge";
import { ScreenHeader, iconButtonClass } from "@/components/flashcards/ScreenHeader";
import { useModules } from "@/hooks/use-modules";
import { moduleBackTarget, modulePercent, parseOrigin, termsLabel } from "@/lib/flashcards";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/module/$id")({
  validateSearch: parseOrigin,
  head: () => pageHead("Модуль — Картки", "Перегляд модуля: прогрес і всі терміни зі значеннями."),
  component: ModuleDetails,
});

function ModuleDetails() {
  const { id } = Route.useParams();
  const origin = Route.useSearch();
  const modules = useModules();
  if (modules === null) return null;
  const module = modules.find((m) => m.id === id);
  if (!module) return <ModuleMissing />;
  const percent = modulePercent(module);

  return (
    <main className="pb-28">
      <ScreenHeader
        back={
          <Link to={moduleBackTarget(origin)} aria-label="Назад" className={iconButtonClass}>
            <ArrowLeft className="size-5" strokeWidth={1.8} />
          </Link>
        }
        title="Перегляд модуля"
      />
      <div className="px-5">
        <section className="rounded-lg border border-border bg-card p-5">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <h2 className="break-words font-serif text-2xl font-semibold leading-tight">{module.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">Автор: Ви · {termsLabel(module.cards.length)}</p>
            </div>
            <PercentBadge value={percent} />
          </div>
          <div
            role="progressbar"
            aria-label="Прогрес модуля"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-4 h-2 overflow-hidden rounded-full bg-background"
          >
            <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
          </div>
        </section>

        <div className="mt-4 space-y-3">
          {module.cards.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/module/$id/study"
                params={{ id: module.id }}
                search={origin}
                className="flex h-24 flex-col items-center justify-center gap-2 rounded-lg border border-border bg-primary px-3 text-center text-base font-semibold text-primary-foreground"
              >
                <Layers className="size-6" strokeWidth={1.6} />
                Режим карток
              </Link>
              <Link
                to="/module/$id/test"
                params={{ id: module.id }}
                search={origin}
                className="flex h-24 flex-col items-center justify-center gap-2 rounded-lg border border-border bg-primary px-3 text-center text-base font-semibold text-primary-foreground"
              >
                <PenLine className="size-6" strokeWidth={1.6} />
                Режим тесту
              </Link>
            </div>
          ) : null}
          <Link
            to="/module/$id/edit"
            params={{ id: module.id }}
            search={origin}
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-background text-sm font-medium"
          >
            <Pencil className="size-4" strokeWidth={1.6} />
            Редагувати
          </Link>
        </div>

        <h3 className="mb-3 mt-7 text-lg font-semibold">Терміни</h3>
        <ul className="space-y-3">
          {module.cards.map((card) => (
            <li
              key={card.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-card px-5 py-4"
            >
              <div className="min-w-0">
                <p className="break-words font-serif text-lg font-semibold">{card.term}</p>
                <p className="mt-0.5 break-words text-sm text-muted-foreground">{card.definition}</p>
              </div>
              {card.known ? (
                <span
                  title="Знаю"
                  className="inline-flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground"
                >
                  <Check className="size-4" strokeWidth={2} />
                  <span className="sr-only">Знаю</span>
                </span>
              ) : (
                <span className="size-7 rounded-full border border-border" title="Ще вчу">
                  <span className="sr-only">Ще вчу</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
