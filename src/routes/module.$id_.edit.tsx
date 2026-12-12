import { createFileRoute } from "@tanstack/react-router";
import { ModuleEditor } from "@/components/flashcards/ModuleEditor";
import { ModuleMissing } from "@/components/flashcards/ModuleMissing";
import { useModules } from "@/hooks/use-modules";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/module/$id_/edit")({
  head: () => pageHead("Редагувати модуль — Картки", "Змініть назву модуля та його картки."),
  component: EditModule,
});

function EditModule() {
  const { id } = Route.useParams();
  const modules = useModules();
  if (modules === null) return null;
  const module = modules.find((m) => m.id === id);
  return module ? <ModuleEditor key={module.id} initial={module} /> : <ModuleMissing />;
}
