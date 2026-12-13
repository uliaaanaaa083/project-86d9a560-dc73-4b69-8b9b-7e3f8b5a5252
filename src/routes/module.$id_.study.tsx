import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { ModuleMissing } from "@/components/flashcards/ModuleMissing";
import { iconButtonClass } from "@/components/flashcards/ScreenHeader";
import { setCardKnown, useModules } from "@/hooks/use-modules";
import { logStudyDay } from "@/hooks/use-study-dates";
import { modulePercent, parseOrigin, type ModuleOrigin, type StudyModule } from "@/lib/flashcards";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/module/$id_/study")({
  validateSearch: parseOrigin,
  head: () => pageHead("Вчити картки — Картки", "Гортайте картки та відмічайте слова, які вже знаєте."),
  component: StudyRoute,
});

function StudyRoute() {
  const { id } = Route.useParams();
  const origin = Route.useSearch();
  const modules = useModules();
  if (modules === null) return null;
  const module = modules.find((m) => m.id === id);
  return module ? <Study key={module.id} module={module} origin={origin} /> : <ModuleMissing />;
}

const faceClass =
  "absolute inset-0 flex flex-col items-center justify-center rounded-lg border border-border bg-card p-8 text-center [backface-visibility:hidden]";

function Study({ module, origin }: { module: StudyModule; origin: ModuleOrigin }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const total = module.cards.length;
  const card = module.cards[index];
  const percent = modulePercent(module);

  const answer = (known: boolean) => {
    if (!card) return;
    setCardKnown(module.id, card.id, known);
    logStudyDay();
    setFlipped(false);
    setIndex((i) => i + 1);
  };

  return (
    <main className="flex min-h-dvh flex-col px-5 pb-8">
      <header className="grid grid-cols-[2.5rem_minmax(0,1fr)_2.5rem] items-center py-3">
        <Link to="/module/$id" params={{ id: module.id }} search={origin} aria-label="Назад" className={`${iconButtonClass} -ml-2`}>
          <ArrowLeft className="size-5" strokeWidth={1.8} />
        </Link>
        <p className="text-center text-base font-semibold" aria-label="Прогрес">
          {card ? `${index + 1}/${total}` : `${total}/${total}`}
        </p>
      </header>
      <div className="h-1.5 overflow-hidden rounded-full bg-card">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${total ? (Math.min(index, total) / total) * 100 : 0}%` }}
        />
      </div>

      {card ? (
        <>
          <div className="flex flex-1 items-center py-8 [perspective:1200px]">
            <button
              key={card.id}
              type="button"
              aria-label={flipped ? "Показати термін" : "Показати значення"}
              onClick={() => setFlipped((f) => !f)}
              className={`relative h-[min(26rem,55dvh)] w-full transition-transform duration-500 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
            >
              <span className={faceClass} aria-hidden={flipped}>
                <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Термін</span>
                <span className="mt-4 break-words font-serif text-4xl font-semibold leading-tight">{card.term}</span>
                <span className="absolute bottom-5 text-xs text-muted-foreground">Торкніться, щоб перевернути</span>
              </span>
              <span className={`${faceClass} [transform:rotateY(180deg)]`} aria-hidden={!flipped}>
                <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Значення</span>
                <span className="mt-4 break-words font-serif text-4xl font-semibold leading-tight">
                  {card.definition}
                </span>
              </span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => answer(false)}
              className="h-14 rounded-full border border-border bg-background text-base font-semibold"
            >
              Ще вчу
            </button>
            <button
              type="button"
              onClick={() => answer(true)}
              className="h-14 rounded-full border border-border bg-primary text-base font-semibold text-primary-foreground"
            >
              Знаю
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="w-full rounded-lg border border-border bg-card px-6 py-10">
            <p className="text-sm font-medium text-muted-foreground">Модуль пройдено</p>
            <p className="mt-3 font-serif text-6xl font-semibold">{percent}%</p>
            <p className="mt-3 text-sm text-muted-foreground">
              Ви знаєте {module.cards.filter((c) => c.known).length} з {total} карток
            </p>
          </div>
          <div className="mt-6 grid w-full grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setIndex(0);
                setFlipped(false);
              }}
              className="h-14 rounded-full border border-border bg-background text-base font-semibold"
            >
              Ще раз
            </button>
            <Link
              to="/module/$id"
              params={{ id: module.id }}
              search={origin}
              className="flex h-14 items-center justify-center rounded-full border border-border bg-primary text-base font-semibold text-primary-foreground"
            >
              До модуля
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
