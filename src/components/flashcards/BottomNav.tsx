import { Link } from "@tanstack/react-router";
import { Folder, Home, SquarePlus } from "lucide-react";

const itemClass =
  "flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground transition-colors";
const activeProps = { className: "text-foreground" };

export function BottomNav() {
  return (
    <nav
      aria-label="Основна навігація"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-background pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex">
        <Link to="/" className={itemClass} activeProps={activeProps} activeOptions={{ exact: true }}>
          <Home className="size-6" strokeWidth={1.6} />
          Головна
        </Link>
        <Link to="/create" className={itemClass} activeProps={activeProps}>
          <SquarePlus className="size-6" strokeWidth={1.6} />
          Додати
        </Link>
        <Link to="/library" className={itemClass} activeProps={activeProps}>
          <Folder className="size-6" strokeWidth={1.6} />
          Бібліотека
        </Link>
      </div>
    </nav>
  );
}
