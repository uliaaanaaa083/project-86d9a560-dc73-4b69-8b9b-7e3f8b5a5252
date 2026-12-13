import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ModuleMissing } from "@/components/flashcards/ModuleMissing";
import { iconButtonClass } from "@/components/flashcards/ScreenHeader";
import { setCardKnown, useModules } from "@/hooks/use-modules";
import { logStudyDay } from "@/hooks/use-study-dates";
import {
  buildTestQuestions,
  isAnswerCorrect,
  modulePercent,
  parseOrigin,
  testDirectionLabel,
  type ModuleOrigin,
  type StudyModule,
  type TestMode,
  type TestQuestion,
} from "@/lib/flashcards";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/module/$id_/quiz")({
  validateSearch: parseOrigin,
  head: () => pageHead("Режим тесту — Картки", "Перевірте себе: введіть значення або термін і дізнайтеся результат."),
  component: TestRoute,
});

function TestRoute() {
  const { id } = Route.useParams();
  const origin = Route.useSearch();
  const modules = useModules();
  if (modules === null) return null;
  const module = modules.find((m) => m.id === id);
  return module ? <ModuleTest key={module.id} module={module} origin={origin} /> : <ModuleMissing />;
}

const MODES: { value: TestMode; label: string; hint: string }[] = [
  { value: "term-to-definition", label: "Термін → Значення", hint: "Бачите термін — вводите значення." },
  { value: "definition-to-term", label: "Значення → Термін", hint: "Бачите значення — вводите термін." },
  { value: "mixed", label: "Змішаний тип", hint: "Напрямок випадково змінюється в кожному питанні." },
];

const primaryButton =
  "flex h-14 w-full items-center justify-center rounded-full border border-border bg-primary text-base font-semibold text-primary-foreground disabled:opacity-50";
const quietButton =
  "flex h-14 w-full items-center justify-center rounded-full border border-border bg-background text-base font-semibold";

function ModuleTest({ module, origin }: { module: StudyModule; origin: ModuleOrigin }) {
  const [mode, setMode] = useState<TestMode>("term-to-definition");
  // Questions are a snapshot taken at the start: saving progress must not reshuffle them.
  const [questions, setQuestions] = useState<TestQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [correct, setCorrect] = useState(0);

  const start = () => {
    setQuestions(buildTestQuestions(module.cards, mode));
    setIndex(0);
    setAnswer("");
    setResult(null);
    setCorrect(0);
  };

  const question = questions?.[index];
  const total = questions?.length ?? 0;

  const check = (value: string) => {
    if (!question) return;
    const ok = isAnswerCorrect(value, question.expected);
    setResult(ok);
    if (ok) setCorrect((n) => n + 1);
    setCardKnown(module.id, question.cardId, ok);
    logStudyDay();
  };

  const next = () => {
    setIndex((i) => i + 1);
    setAnswer("");
    setResult(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (result !== null) next();
    else if (answer.trim()) check(answer);
  };

  const back = (
    <Link
      to="/module/$id"
      params={{ id: module.id }}
      search={origin}
      aria-label="Назад"
      className={`${iconButtonClass} -ml-2`}
    >
      <ArrowLeft className="size-5" strokeWidth={1.8} />
    </Link>
  );

  if (questions === null) {
    return (
      <main className="flex min-h-dvh flex-col px-5 pb-8">
        <header className="flex items-center gap-2 py-3">
          {back}
          <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">Режим тесту</h1>
        </header>
        <p className="mt-2 break-words font-serif text-2xl font-semibold leading-tight">{module.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">Оберіть, як проходитиме тест.</p>

        <div role="radiogroup" aria-label="Тип тесту" className="mt-5 space-y-3">
          {MODES.map((option) => {
            const selected = option.value === mode;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setMode(option.value)}
                className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border bg-card px-5 py-4 text-left transition-colors ${selected ? "border-foreground" : "border-border"}`}
              >
                <span className="min-w-0">
                  <span className="block text-base font-semibold">{option.label}</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{option.hint}</span>
                </span>
                <span
                  className={`inline-flex size-6 items-center justify-center rounded-full border ${selected ? "border-foreground bg-primary" : "border-border bg-background"}`}
                >
                  {selected ? <Check className="size-4" strokeWidth={2} /> : null}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-auto pt-8">
          {module.cards.length === 0 ? (
            <p className="mb-3 text-center text-sm text-muted-foreground">У цьому модулі ще немає карток.</p>
          ) : null}
          <button type="button" onClick={start} disabled={module.cards.length === 0} className={primaryButton}>
            Почати тест
          </button>
        </div>
      </main>
    );
  }

  if (!question) {
    const percent = total ? Math.round((correct / total) * 100) : 0;
    return (
      <main className="flex min-h-dvh flex-col px-5 pb-8">
        <header className="flex items-center gap-2 py-3">
          {back}
          <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">Результат тесту</h1>
        </header>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="w-full rounded-lg border border-border bg-card px-6 py-10">
            <p className="text-sm font-medium text-muted-foreground">Тест завершено</p>
            <p className="mt-3 font-serif text-6xl font-semibold" aria-label="Результат">
              {percent}%
            </p>
            <p className="mt-3 text-base font-medium">
              Правильно {correct} з {total}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Прогрес модуля: {modulePercent(module)}%</p>
          </div>
          <div className="mt-6 w-full space-y-3">
            <button type="button" onClick={start} className={quietButton}>
              Пройти ще раз
            </button>
            <Link to="/module/$id" params={{ id: module.id }} search={origin} className={primaryButton}>
              Повернутися до модуля
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const answering = result === null;
  const last = index === total - 1;

  return (
    <main className="flex min-h-dvh flex-col px-5 pb-8">
      <header className="grid grid-cols-[2.5rem_minmax(0,1fr)_2.5rem] items-center py-3">
        {back}
        <p className="text-center text-base font-semibold" aria-label="Прогрес">
          {index + 1} / {total}
        </p>
      </header>
      <div className="h-1.5 overflow-hidden rounded-full bg-card">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${(index / total) * 100}%` }}
        />
      </div>

      <div className="mt-6 flex min-h-48 flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-10 text-center">
        <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {testDirectionLabel[question.direction]}
        </span>
        <span className="mt-4 break-words font-serif text-4xl font-semibold leading-tight">{question.prompt}</span>
      </div>

      <form onSubmit={submit} className="mt-6 flex flex-1 flex-col">
        <input
          key={index}
          autoFocus
          aria-label="Ваша відповідь"
          placeholder={question.direction === "term-to-definition" ? "Введіть значення" : "Введіть термін"}
          value={answer}
          readOnly={!answering}
          onChange={(e) => setAnswer(e.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className={`h-14 w-full rounded-full border bg-background px-5 text-base outline-hidden placeholder:text-muted-foreground/70 ${
            answering
              ? "border-border focus:border-foreground"
              : result
                ? "border-success text-success"
                : "border-destructive text-destructive"
          }`}
        />

        <div aria-live="polite" className="mt-4">
          {result === true ? (
            <div className="flex items-center gap-3 rounded-lg border border-success bg-success-soft px-5 py-4 text-success">
              <Check className="size-5 shrink-0" strokeWidth={2} />
              <p className="font-semibold">Правильно!</p>
            </div>
          ) : null}
          {result === false ? (
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-destructive bg-destructive/10 px-5 py-4">
              <X className="mt-0.5 size-5 shrink-0 text-destructive" strokeWidth={2} />
              <div className="min-w-0">
                <p className="font-semibold text-destructive">Неправильно</p>
                <p className="mt-1 text-sm text-muted-foreground">Правильна відповідь:</p>
                <p className="break-words font-serif text-xl font-semibold">{question.expected}</p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-auto space-y-3 pt-8">
          {answering ? (
            <>
              <button type="submit" disabled={!answer.trim()} className={primaryButton}>
                Перевірити
              </button>
              <button
                type="button"
                onClick={() => check("")}
                className="mx-auto block px-4 py-2 text-sm font-medium text-muted-foreground"
              >
                Не знаю
              </button>
            </>
          ) : (
            <button type="submit" className={primaryButton}>
              {last ? "Завершити тест" : "Наступне питання"}
            </button>
          )}
        </div>
      </form>
    </main>
  );
}
