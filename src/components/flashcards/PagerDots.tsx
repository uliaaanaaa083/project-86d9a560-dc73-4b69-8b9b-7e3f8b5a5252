export function PagerDots({
  count,
  active,
  label,
  onSelect,
}: {
  count: number;
  active: number;
  /** Accessible name of one dot, e.g. "Картка" gives "Картка 2". */
  label: string;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="mt-3 flex justify-center gap-1">
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`${label} ${i + 1}`}
          aria-current={i === active}
          onClick={() => onSelect(i)}
          className="inline-flex size-6 items-center justify-center"
        >
          <span
            className={`size-2 rounded-full border border-foreground transition-colors ${i === active ? "bg-foreground" : "bg-transparent"}`}
          />
        </button>
      ))}
    </div>
  );
}
