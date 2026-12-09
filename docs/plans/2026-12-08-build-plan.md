# Desktop Portfolio: Build Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the approved desktop portfolio as a Next.js site on Vercel, matching the approved prototype.

**Architecture:** One Next.js App Router page renders a client-side desktop. A pure reducer (`windowStore`) owns window state (open, focus, z-order, minimize, maximize, position). Content (projects, About, Contact) lives in typed files under `src/content/`. Adding a project means adding one entry to `projects.ts`. Deep links (`/projects/[slug]`) render the same desktop with that window open. Design tokens from the Design System become CSS variables and the Tailwind theme.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS 4, `react-rnd` for drag and resize, `react-markdown` for How I Built This, Vitest + React Testing Library for units, Playwright for end-to-end tests. Pin exact versions in `package.json` at install time; none may be less than two weeks old.

**Spec:** `docs/2026-12-06-desktop-portfolio-design.md` (approved 8 Dec 2026). **Design references:** Design System "Anthony Ware Desktop" (`https://claude.ai/artifact/CxkiHKjcz4PFU4xS1jDyzT`, `project/tokens.json`, component READMEs) and the prototype canvas (`https://claude.ai/artifact/AQ9wvDGNRTmmxNUZLi2SfM#page-proto`). **Copy:** `docs/copy-draft.md` (approved, use verbatim).

## Global Constraints
- Every color, size, radius, shadow, blur and z-index comes from a token. No raw hex values in components except inside `src/styles/tokens.css`.
- Font: Manrope through `next/font/google`, weights 500, 600, 700, 800.
- Copy comes from `docs/copy-draft.md` word for word. No phone number anywhere.
- Original look: no logos, icons or wallpapers from any real OS or brand.
- Text contrast is at least 4.5:1. Every control is a `<button>` or `<a>` with the `focus-ring` on `:focus-visible`. Touch targets are at least 44px.
- One motion only (window open: scale from 0.96 plus fade, 160ms). Off under `prefers-reduced-motion`.
- Works at 1440×900, 1280×720 and 390×844. Below 768px: icon grid, full-screen windows, no drag.
- No login or cookie is needed for any recruiter path inside a window.
- The repo is public on GitHub (it's a portfolio piece): no secrets, no `.env` files committed.

## Review Focus
1. **Window dragged off-screen or browser resized smaller:** windows are clamped so the title bar stays reachable inside the viewport and above the dock. Test in Task 4.
2. **Same project opened twice (icon, then Start menu):** focuses the existing window and never duplicates it. Test in Task 2.
3. **Deep link to an unknown slug** (`/projects/nope`): renders the desktop with About Me and a 404 status, with no crash. Test in Task 8.
4. **A live site that never loads** (offline, blocked): the fallback appears after 8 seconds, and the info panel is still usable. Test in Task 5.
5. **Keyboard-only visitor:** they can reach every icon, open a window, close it with Escape, and focus returns to the icon. Test in Task 10.

---

### Task 1: Scaffold, tokens and fonts
**Files:** Create `package.json`, `next.config.ts`, `tsconfig.json`, `src/app/layout.tsx`, `src/app/globals.css`, `src/styles/tokens.css`, `scripts/tokens-to-css.ts`, `design/tokens.json` (copied from the Design System), `vitest.config.ts`, `playwright.config.ts`, `.gitignore` (must include `.env*`). Test: `tests/unit/tokens.test.ts`.

**Produces:** CSS variables named exactly like the tokens (`--sky-top`, `--glass`, `--radius-xl`, `--shadow-window`, `--z-dock`, …), plus the type classes `.display-name`, `.window-heading`, `.role`, `.body`, `.body-sm`, `.label` and `.window-title`.

- [ ] Write a failing test: `tokensToCss(tokens)` output contains `--sky-top:#f7c873;`, `--radius-xl:20px;`, `--z-welcome:50;` and `.display-name{` with `font-size:44px`.
- [ ] Run `npx vitest run tests/unit/tokens.test.ts`. Expected: FAIL (module not found).
- [ ] Implement `tokensToCss(tokens: DesignTokens): string` in `scripts/tokens-to-css.ts`. Add the npm script `tokens` that writes `src/styles/tokens.css`.
- [ ] Run the test. Expected: PASS. Run `npm run build`. Expected: success.
- [ ] Commit: `chore: scaffold Next.js app with design tokens`.

### Task 2: Content model and window store
**Files:** Create `src/content/projects.ts`, `src/content/types.ts`, `src/desktop/windowStore.ts`. Test: `tests/unit/projects.test.ts`, `tests/unit/windowStore.test.ts`.

**Produces:**
```ts
type ProjectMode = 'live' | 'walkthrough' | 'link';
interface Project { id: string; slug: string; name: string; shortName: string; featured: boolean; mode: ProjectMode;
  url: string; tile: 'terminal' | 'board' | 'api' | 'neutral'; stack: string[];
  what: string; why: string; shows: string; tryIt?: string; headsUp?: string;
  links: { label: string; href: string }[]; screenshots?: { src: string; caption: string }[] }
type WindowId = 'about' | 'contact' | 'how' | `project:${string}`;
interface WinState { id: WindowId; z: number; minimized: boolean; maximized: boolean; x: number; y: number; w: number; h: number }
interface DesktopState { windows: WinState[]; focused: WindowId | null; startOpen: boolean }
type Action = { type: 'open' | 'close' | 'focus' | 'minimize' | 'toggleMaximize'; id: WindowId }
  | { type: 'move'; id: WindowId; x: number; y: number } | { type: 'resize'; id: WindowId; w: number; h: number }
  | { type: 'toggleStart' } | { type: 'closeStart' };
function reducer(s: DesktopState, a: Action): DesktopState;
const initialState: DesktopState; // About Me open and focused
```
- [ ] Write failing tests. The projects list has 3 entries with unique slugs `space-trader`, `card-log`, `northwind`. Card Log has `mode: 'walkthrough'`, the others `live`. Space Trader's `url` is `https://space-trader-eight.vercel.app/terminal`. Every `shortName` is ≤ 30 characters.
- [ ] Write failing reducer tests: opening an open window focuses it and doesn't add a second (Review Focus 2); focus gives the highest `z`; closing the focused window focuses the next-highest; `minimize` then `open` restores it; `toggleMaximize` flips; opening a window closes the Start menu.
- [ ] Run `npx vitest run tests/unit`. Expected: FAIL.
- [ ] Implement `projects.ts` from `docs/copy-draft.md`, and implement the reducer.
- [ ] Run tests. Expected: PASS. Commit: `feat: projects content and window store`.

### Task 3: Desktop shell (wallpaper, icons, dock, Start menu)
**Files:** Create `src/desktop/Desktop.tsx`, `DesktopIcon.tsx`, `Dock.tsx`, `StartMenu.tsx`, `icons.tsx`. Test: `tests/e2e/desktop.spec.ts`.

**Consumes:** `reducer`, `initialState`, `projects`.
- [ ] Write a failing e2e test. Desktop icons show in the order About Me, Space Trader, Card Log, Northwind API, How I Built This, Contact (featured projects only). The dock shows Start, one button per open window, and a clock. Start opens a menu listing all projects, then About Me, How I Built This, Contact. Escape closes the Start menu.
- [ ] Run `npx playwright test tests/e2e/desktop.spec.ts`. Expected: FAIL.
- [ ] Build the components to match the prototype (A2, A6) and the DesktopIcon, Dock and StartMenu guidelines. Icons are inline SVG paths taken from the prototype. Desktop: double click or Enter opens. Touch: one tap opens.
- [ ] Run the test. Expected: PASS. Commit: `feat: desktop shell`.

### Task 4: Window component
**Files:** Create `src/desktop/Window.tsx`. Test: `tests/e2e/window.spec.ts`.

**Produces:** `<Window id title onClose children />`, a `role="dialog"` with `aria-labelledby` set to the title.
- [ ] Write a failing e2e test. Clicking an inactive window brings it to the front. Dragging the title bar moves the window. Dragging past the viewport edge clamps it so the title bar stays visible and above the dock (Review Focus 1). Shrinking the viewport to 1280×720 re-clamps open windows. Maximize fills the area above the dock. Escape closes the focused window and returns focus to its icon.
- [ ] Run it. Expected: FAIL.
- [ ] Implement it with `react-rnd` (drag handle = title bar, bounds = desktop area minus the dock). Use the three dot buttons with aria-labels "Close", "Minimize" and "Maximize". Under 768px, render the window full screen with a back bar and no drag.
- [ ] Run it. Expected: PASS. Commit: `feat: draggable windows`.

### Task 5: Project windows (live, walkthrough, fallback)
**Files:** Create `src/windows/ProjectWindow.tsx`, `InfoPanel.tsx`, `Walkthrough.tsx`, `EmbedFallback.tsx`. Add `public/screenshots/card-log-*.png` (taken by hand from the live Card Log). Test: `tests/e2e/projects.spec.ts`, `tests/unit/embed.test.tsx`.

- [ ] Write a failing unit test: `EmbedFallback` shows when `mode === 'link'`, and when the iframe hasn't fired `load` within 8000 ms (fake timers; Review Focus 4).
- [ ] Write a failing e2e test. Space Trader opens with an iframe to its URL and an info panel matching the copy. **Inside the frame, the "LAUNCH SIMULATOR" button is visible without scrolling at 1440×900 and at 1280×720** (frame locator, decision D13). Card Log shows the walkthrough, and "Request access" opens Contact. The info panel collapses to a 44px "Info" strip and is collapsed by default below 1366px wide.
- [ ] Run them. Expected: FAIL.
- [ ] Implement. The iframe gets `title={project.name}`, `loading="lazy"` and `referrerPolicy="strict-origin-when-cross-origin"`. On phones the info panel is a bottom sheet (prototype P3).
- [ ] Run them. Expected: PASS. Commit: `feat: project windows`.

### Task 6: About Me, Contact and How I Built This
**Files:** Create `src/windows/AboutWindow.tsx`, `ContactWindow.tsx`, `HowWindow.tsx`, `src/content/about.ts`, `content/process-log.md` (public, edited copy of the log), `content/design-brief.md`. Test: `tests/e2e/content.spec.ts`.

- [ ] Write a failing e2e test. About Me shows "Anthony Ware", "Full stack web developer who builds with AI", 3 highlights and 5 skill groups. Contact shows `ware.d.anthony@gmail.com`, and Copy puts it on the clipboard. No text on the page matches a phone-number pattern. How I Built This renders the log, has a section nav (Idea, Design, Build, Launch, Design brief, All decisions), and links to the canvas and the Design System.
- [ ] Run it. Expected: FAIL.
- [ ] Implement it to match prototype A2, A7 and A9. Render Markdown with `react-markdown`. Before committing `content/process-log.md`, Anthony reviews the public copy.
- [ ] Run it. Expected: PASS. Commit: `feat: about, contact and process windows`.

### Task 7: Welcome screen
**Files:** Create `src/desktop/Welcome.tsx`. Test: `tests/e2e/welcome.spec.ts`.
- [ ] Write a failing e2e test. The first visit shows the welcome card. It leaves on Enter, a click, any key, or after 1500 ms. It doesn't show again in the same session (`sessionStorage` key `awd-welcomed`), under `prefers-reduced-motion: reduce`, or on a `/projects/*` deep link. Focus lands on the About Me window afterward.
- [ ] Run it. Expected: FAIL. Implement it to match A1. Run it. Expected: PASS. Commit: `feat: welcome screen`.

### Task 8: Deep links and sharing metadata
**Files:** Create `src/app/projects/[slug]/page.tsx`, `src/app/not-found.tsx`, `src/app/opengraph-image.tsx`. Test: `tests/e2e/routes.spec.ts`.
- [ ] Write a failing e2e test. `/projects/card-log` opens the desktop with Card Log focused and no welcome. Opening and closing windows updates the URL with `history.replaceState`. `/projects/nope` returns 404 and shows the desktop with About Me (Review Focus 3). Each project page has its own `<title>` and Open Graph title.
- [ ] Run it. Expected: FAIL. Implement `generateStaticParams` from `projects` and `generateMetadata` per project. Run it. Expected: PASS. Commit: `feat: deep links`.

### Task 9: Phone and small-laptop layouts
**Files:** Modify the components from Tasks 3–6. Test: `tests/e2e/responsive.spec.ts`.
- [ ] Write a failing e2e test at 390×844. Icons are in a 3-column grid with the profile card on top. Opening About Me shows it full screen with a back button. A project shows the live site with a bottom sheet. Nothing scrolls sideways. At 1280×720, About Me plus Space Trader fit above the dock.
- [ ] Run it. Expected: FAIL. Implement it to match P1–P3 and A2b. Run it. Expected: PASS. Commit: `feat: responsive layouts`.

### Task 10: Accessibility and performance pass
**Files:** Test: `tests/e2e/a11y.spec.ts` (with `@axe-core/playwright`).
- [ ] Write a failing test: axe reports no serious or critical issues on the desktop, About Me and each project window. A keyboard-only run reaches every icon with Tab, opens with Enter, closes with Escape, and focus returns (Review Focus 5). Reduced motion turns off the window animation.
- [ ] Run, fix and re-run until it passes. Run Lighthouse on the production build: Accessibility ≥ 95, Performance ≥ 90 on desktop. Commit: `fix: accessibility pass`.

### Task 11: Launch
- [ ] Anthony creates the GitHub repo and connects it to Vercel (his accounts). Claude prepares a `README.md` covering what the site is, the stack, how to add a project (one entry in `src/content/projects.ts`), and links to the Design System and the prototype.
- [ ] Deploy. Smoke test the live URL with the full Playwright suite (`BASE_URL=<live url> npx playwright test`).
- [ ] Capture final screenshots (canvas screens and the live site) into `content/screenshots/`, and add them to How I Built This.
- [ ] Update `process-log.md` with the Build and Launch stages. Commit and deploy.

## Separate task (not in this plan)
**Card Log guest demo** (decision D10) lives in the Card Log repo. When it ships, change Card Log's `mode` to `'live'` in `projects.ts`. Nothing else needs to change.
