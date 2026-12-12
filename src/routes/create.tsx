import { createFileRoute } from "@tanstack/react-router";
import { ModuleEditor } from "@/components/flashcards/ModuleEditor";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/create")({
  head: () => pageHead("Створити модуль — Картки", "Створіть новий модуль із картками: термін і значення."),
  component: CreateModule,
});

function CreateModule() {
  return <ModuleEditor />;
}
