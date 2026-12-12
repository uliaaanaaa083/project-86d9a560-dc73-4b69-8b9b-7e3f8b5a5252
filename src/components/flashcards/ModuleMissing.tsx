import { Link } from "@tanstack/react-router";

export function ModuleMissing() {
  return (
    <div className="px-5 pt-24 text-center">
      <h1 className="text-xl font-semibold">Модуль не знайдено</h1>
      <p className="mt-2 text-sm text-muted-foreground">Можливо, його було видалено на цьому пристрої.</p>
      <Link
        to="/library"
        className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 font-semibold text-primary-foreground"
      >
        До бібліотеки
      </Link>
    </div>
  );
}
