<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Screens are routes under `src/routes` (not a state-based page switcher); `__root.tsx` hides the bottom nav by pathname. Why: the stack requires file routes, and navigation stays instant.
- Modules, cards and progress live in `localStorage` through `src/hooks/use-modules.ts` (`useSyncExternalStore`, `null` until hydrated). Why: the user asked for device-only storage, and this avoids hydration mismatches.
- Pure rules (completion percent, bulk-import parsing, plural wording, sample data) stay in `src/lib/flashcards.ts` with tests in `src/test/flashcards.test.ts`. Why: keeps the rules testable without a browser.
- Shared UI for the app lives in `src/components/flashcards`; colors and fonts come only from tokens in `src/styles.css`. Why: one place to restyle.
- The module editor is a full-height column whose card list scrolls inside it (`data-testid="card-list-scroll"`), not the page. Why: the header and the + button must stay put while the list scrolls.
- Where a module was opened from travels as the optional `from` search param (`parseOrigin` / `moduleBackTarget` in `src/lib/flashcards.ts`) on the module, study and edit routes; pass `search={origin}` on links between them. Why: the back arrow must return to the screen the user came from, also after a refresh.
- The Home featured-card module filter is stored in `localStorage` through `src/hooks/use-featured-filter.ts`; its rules (`activeFilterIds`, `featuredModules`) and Home paging (`pageModules`) are pure functions in `src/lib/flashcards.ts`. Why: same device-only storage and testable rules as modules.
- Test mode lives at `/module/$id/quiz` (`module.$id_.quiz.tsx`), not `/test`. Why: a route file ending in `.test.tsx` is picked up by vitest as a test file and fails the run.
- Test-mode rules (`isAnswerCorrect`, `buildTestQuestions`) are pure functions in `src/lib/flashcards.ts`; the session snapshots its questions at start and marks each card known/unknown per answer. Why: saving progress re-renders the module and must not rebuild the questions.
- Study days (`YYYY-MM-DD`, local time) live in `localStorage` through `src/hooks/use-study-dates.ts`; every study or test answer calls `logStudyDay()`. Streak, wording and calendar rules are pure functions in `src/lib/streak.ts` with tests in `src/test/streak.test.ts`. `StreakCalendar` reads today's date, so mount it only after the dates have loaded in the browser. Why: avoids hydration mismatches and keeps the rules testable.
