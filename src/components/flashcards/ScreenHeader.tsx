import type { ReactNode } from "react";

export const iconButtonClass =
  "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-card";

export function ScreenHeader({
  back,
  title,
  right,
}: {
  back: ReactNode;
  title: ReactNode;
  right?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 bg-background px-3 py-3">
      {back}
      <h1 className="min-w-0 flex-1 truncate text-lg font-semibold">{title}</h1>
      {right ? <div className="flex shrink-0 items-center gap-1">{right}</div> : null}
    </header>
  );
}
