export function PercentBadge({ value }: { value: number }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
      {value}%
    </span>
  );
}
