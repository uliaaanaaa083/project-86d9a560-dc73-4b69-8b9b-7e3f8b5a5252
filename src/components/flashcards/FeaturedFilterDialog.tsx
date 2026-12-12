import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { setFeaturedFilter } from "@/hooks/use-featured-filter";
import { activeFilterIds, termsLabel, type StudyModule } from "@/lib/flashcards";
import { InfoDialog } from "./InfoDialog";

const helperClass = "rounded-full border border-border bg-card px-4 py-2 text-sm font-medium";

/** Mount only while open, so the checkboxes start from the saved choice each time. */
export function FeaturedFilterDialog({
  modules,
  selected,
  onClose,
}: {
  modules: StudyModule[];
  selected: string[];
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<string[]>(() => {
    const active = activeFilterIds(modules, selected);
    return active.length > 0 ? active : modules.map((m) => m.id);
  });

  const toggle = (id: string, checked: boolean) =>
    setDraft((list) => (checked ? [...list.filter((x) => x !== id), id] : list.filter((x) => x !== id)));

  return (
    <InfoDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Вибрати модулі для слів"
      description="Велика картка на головній показуватиме слова лише з позначених модулів."
    >
      <div className="flex gap-2">
        <button type="button" className={helperClass} onClick={() => setDraft(modules.map((m) => m.id))}>
          Усі модулі
        </button>
        <button type="button" className={helperClass} onClick={() => setDraft([])}>
          Очистити
        </button>
      </div>
      <ul className="max-h-[45dvh] space-y-2 overflow-y-auto overscroll-contain">
        {modules.map((m) => (
          <li key={m.id}>
            <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
              <Checkbox
                checked={draft.includes(m.id)}
                onCheckedChange={(value) => toggle(m.id, value === true)}
                className="size-5 rounded-md border-border bg-background shadow-none"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{m.title}</span>
                <span className="block text-xs text-muted-foreground">{termsLabel(m.cards.length)}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      {draft.length === 0 ? (
        <p className="text-sm text-muted-foreground">Нічого не вибрано — слова братимуться з усіх модулів.</p>
      ) : null}
      <button
        type="button"
        onClick={() => {
          setFeaturedFilter(activeFilterIds(modules, draft));
          onClose();
        }}
        className="h-12 w-full rounded-full bg-primary font-semibold text-primary-foreground"
      >
        Застосувати
      </button>
    </InfoDialog>
  );
}
