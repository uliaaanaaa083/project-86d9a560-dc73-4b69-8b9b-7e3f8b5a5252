# Рожеві Картки Слів

Build a mobile-first flashcard language learning web app (maximum width 480px centered on desktop, full width on mobile) in Ukrainian language, strictly following a minimalist soft pastel pink aesthetic.



### 1. Visual Style & Color Palette

- Background: Very soft blush pink (#FDF2F4).

- Cards & Containers: Light pastel pink (#FADADD) with subtle 1px border (#E8B4BC) and rounded corners (20px).

- Accent & Active Badges: Coral/rose pink (#F4A4B0).

- Primary Text & Icons: Deep burgundy/plum brown (#4A202A) — clean, high contrast, never pure black.

- Typography: Clean sans-serif for UI (Inter), and an elegant serif font (Merriweather or Playfair Display) for the main study words on flashcards.

- Style: Flat minimalist line icons, generous padding, soft aesthetic without heavy drop shadows.



### 2. Navigation & Screens

Create a seamless state-based navigation with a fixed bottom navigation bar containing 3 items: "Головна" (Home icon), "Додати" (Plus icon in square), "Бібліотека" (Folder icon). Hide the bottom bar on "Create Module", "Profile", and "Study Mode" screens.



#### Screen 1: Головна (Home)

- Top header: Rounded search input ("Пошук") on the left, circular avatar with letter "У" on the right (clicking opens Profile).

- Featured Quick-Review Card: Large pink card showing a random word from existing modules (e.g., "Apple" in large serif font, "Яблуко" below it), a 3-dots menu icon in top-right, and 4 pagination dots below (`● ○ ○ ○`) allowing users to swipe or click through 4 featured cards.

- Recent Modules Grid (2x2): Shows up to 4 recent modules. Each card displays Title (e.g., "Модуль 1"), "Автор: Ви", and a coral pill badge with completion percentage (e.g., "93%"). Clicking opens the Module Details screen.



#### Screen 2: Бібліотека (Library)

- Header with back arrow `←` and title "Бібліотека".

- Search bar ("Пошук") that filters modules in real time.

- Vertical list of all modules. Each full-width card shows: Module Title, "Автор: Ви", term count (e.g., "45 термінів"), and completion badge ("93%").



#### Screen 3: Створити модуль (Create / Edit Module)

- Header with back arrow `←`, title "Створити модуль", settings gear icon, and checkmark `✓` (Save button).

- Underlined input field "Назва модуля".

- Action button with camera icon: "Відсканувати документ" (for now, opens a clean modal allowing users to paste text lines formatted as `word - translation` to bulk-import cards).

- List of card creation boxes: Each pink card has two underlined inputs: "Термін" and "Значення", plus a subtle delete button.

- Floating Action Button (FAB): Circular coral pink button with `+` in the bottom right corner that adds a new empty card box and scrolls to it.



#### Screen 4: Профіль (Profile)

- Header with back arrow `←` and title "Профіль".

- Large centered circular avatar "У".

- Two wide rounded buttons: "Налаштування" (with gear icon) and "Сповіщення" (with bell icon) — clicking opens clean placeholder modals.

- "Досягнення" section: Large pink card showing "1 тиждень", a flame icon in the center, and a weekly tracker row (`П В С Чт Пт Сб Нд` with dates `6 7 8 9 10 11 12`) where active days (7, 9, 11) are highlighted with coral circles.



#### Screen 5: Перегляд модуля (Module Details) & Study Mode

- Clicking any module opens its details: Title, progress %, "Редагувати" button, a prominent "Вчити картки" button, and the list of all term/definition pairs in that module.

- Clicking "Вчити картки" opens Study Mode: an interactive 3D flip-card in the center (tap to flip between Term and Definition), progress counter (e.g., 1/10), and two bottom buttons: "Ще вчу" (Still learning) and "Знаю" (Know it), which dynamically updates the module's completion percentage.



### 3. Data & Initial State

- Persist all modules, cards, and learning progress in `localStorage`.

- Pre-populate the app on first load with 4 sample modules containing realistic English-Ukrainian vocabulary pairs so the UI looks complete immediately.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/86d9a560-dc73-4b69-8b9b-7e3f8b5a5252).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
