import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Camera, Check, Plus, Settings, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { saveModule } from "@/hooks/use-modules";
import { parseBulk, type ModuleOrigin, type StudyModule } from "@/lib/flashcards";
import { InfoDialog } from "./InfoDialog";
import { ScreenHeader, iconButtonClass } from "./ScreenHeader";

type Draft = { key: string; id: string | null; term: string; definition: string; known: boolean };

export function ModuleEditor({ initial, origin = {} }: { initial?: StudyModule; origin?: ModuleOrigin }) {
  const navigate = useNavigate();
  const counter = useRef(0);
  const lastCard = useRef<HTMLLIElement | null>(null);
  const scrollToLast = useRef(false);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [cards, setCards] = useState<Draft[]>(() =>
    initial
      ? initial.cards.map((c) => ({ key: c.id, id: c.id, term: c.term, definition: c.definition, known: c.known }))
      : [
          { key: "start-1", id: null, term: "", definition: "", known: false },
          { key: "start-2", id: null, term: "", definition: "", known: false },
        ],
  );
  const [error, setError] = useState("");
  const [scanOpen, setScanOpen] = useState(false);
  const [scanText, setScanText] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const blank = (): Draft => {
    counter.current += 1;
    return { key: `draft-${counter.current}`, id: null, term: "", definition: "", known: false };
  };

  useEffect(() => {
    if (!scrollToLast.current) return;
    scrollToLast.current = false;
    lastCard.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    lastCard.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [cards.length]);

  const update = (key: string, field: "term" | "definition", value: string) =>
    setCards((list) => list.map((c) => (c.key === key ? { ...c, [field]: value } : c)));

  const addCard = () => {
    scrollToLast.current = true;
    setCards((list) => [...list, blank()]);
  };

  const parsed = parseBulk(scanText);

  const importCards = () => {
    if (parsed.length === 0) return;
    setCards((list) => [
      ...list.filter((c) => c.term.trim() || c.definition.trim()),
      ...parsed.map((p) => ({ ...blank(), ...p })),
    ]);
    setScanText("");
    setScanOpen(false);
    setError("");
  };

  const save = () => {
    const ready = cards
      .map((c) => ({ ...c, term: c.term.trim(), definition: c.definition.trim() }))
      .filter((c) => c.term && c.definition);
    if (!title.trim()) return setError("Вкажіть назву модуля.");
    if (ready.length === 0) return setError("Додайте хоча б одну картку з терміном і значенням.");
    const id = saveModule({
      id: initial?.id ?? null,
      title,
      cards: ready.map(({ id: cardId, term, definition, known }) => ({ id: cardId, term, definition, known })),
    });
    void navigate({ to: "/module/$id", params: { id }, search: origin });
  };

  const back = initial ? (
    <Link to="/module/$id" params={{ id: initial.id }} search={origin} aria-label="Назад" className={iconButtonClass}>
      <ArrowLeft className="size-5" strokeWidth={1.8} />
    </Link>
  ) : (
    <Link to="/" aria-label="Назад" className={iconButtonClass}>
      <ArrowLeft className="size-5" strokeWidth={1.8} />
    </Link>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <ScreenHeader
        back={back}
        title={initial ? "Редагувати модуль" : "Створити модуль"}
        right={
          <>
            <button type="button" aria-label="Налаштування модуля" className={iconButtonClass} onClick={() => setSettingsOpen(true)}>
              <Settings className="size-5" strokeWidth={1.8} />
            </button>
            <button type="button" aria-label="Зберегти" className={iconButtonClass} onClick={save}>
              <Check className="size-6" strokeWidth={2} />
            </button>
          </>
        }
      />

      <div
        data-testid="card-list-scroll"
        className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-24 pt-2"
      >
        <div>
          <input
            aria-label="Назва модуля"
            placeholder="Назва модуля"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError("");
            }}
            className="field-underline text-lg font-medium"
          />
        </div>

        <button
          type="button"
          onClick={() => setScanOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card px-4 py-3 text-sm font-medium transition-colors hover:bg-primary"
        >
          <Camera className="size-5" strokeWidth={1.6} />
          Відсканувати документ
        </button>

        {error ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        ) : null}

        <ul className="space-y-4">
          {cards.map((card, index) => (
            <li
              key={card.key}
              ref={index === cards.length - 1 ? lastCard : undefined}
              className="rounded-lg border border-border bg-card p-5"
            >
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">{index + 1}</span>
                <button
                  type="button"
                  aria-label={`Видалити картку ${index + 1}`}
                  onClick={() => setCards((list) => list.filter((c) => c.key !== card.key))}
                  className="-mr-2 inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-destructive"
                >
                  <Trash2 className="size-4" strokeWidth={1.6} />
                </button>
              </div>
              <input
                aria-label={`Термін ${index + 1}`}
                placeholder="Термін"
                value={card.term}
                onChange={(e) => update(card.key, "term", e.target.value)}
                className="field-underline"
              />
              <input
                aria-label={`Значення ${index + 1}`}
                placeholder="Значення"
                value={card.definition}
                onChange={(e) => update(card.key, "definition", e.target.value)}
                className="field-underline mt-3"
              />
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        aria-label="Додати картку"
        onClick={addCard}
        className="fixed bottom-6 right-[max(1.5rem,calc(50%_-_240px_+_1.5rem))] z-40 inline-flex size-14 items-center justify-center rounded-full border border-border bg-primary text-primary-foreground transition-transform active:scale-95"
      >
        <Plus className="size-7" strokeWidth={1.8} />
      </button>

      <InfoDialog
        open={scanOpen}
        onOpenChange={setScanOpen}
        title="Відсканувати документ"
        description="Вставте текст — кожна картка з нового рядка у форматі «слово - переклад»."
      >
        <textarea
          aria-label="Текст для імпорту"
          value={scanText}
          onChange={(e) => setScanText(e.target.value)}
          rows={7}
          placeholder={"apple - яблуко\nbread - хліб"}
          className="w-full resize-none rounded-lg border border-border bg-card p-4 text-base outline-hidden placeholder:text-muted-foreground/70 focus:border-foreground"
        />
        <p className="text-sm text-muted-foreground">Розпізнано карток: {parsed.length}</p>
        <button
          type="button"
          onClick={importCards}
          disabled={parsed.length === 0}
          className="h-12 w-full rounded-full bg-primary font-semibold text-primary-foreground disabled:opacity-50"
        >
          Додати картки
        </button>
      </InfoDialog>

      <InfoDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        title="Налаштування модуля"
        description="Тут згодом з’являться налаштування модуля: мови, видимість та порядок карток."
      />
    </div>
  );
}
