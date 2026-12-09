# Anthony Ware Desktop

The design system for Anthony Ware's portfolio site: a personal desktop where each project opens as a live site in a frosted-glass window. The style is **Modern Glass**, an original look inspired by desktop operating systems in general. It is not a copy of any one of them.

Built 8 Dec 2026 from the approved design brief, the chosen style direction (B · Modern Glass) and the approved site copy.

## Who it's for
Recruiters hiring a full stack web developer with AI build experience. Every screen answers, in order: who is this, what role do they want, what can they build, how do I reach them.

## Principles
1. **Recruiter first, desktop second.** The desktop is the frame, not a puzzle. About Me opens on its own, and nothing important hides behind a click.
2. **Glass over a warm sky.** Content sits on frosted white `glass` surfaces over a sunrise wallpaper (`sky-top` → `sky-mid` → `sky-bottom`). Text never sits directly on the wallpaper, except icon labels, which always carry a shadow.
3. **One loud thing per screen.** Most UI is ink on glass. Color is spent on the icon tiles, the window control dots and the one primary (`navy`) button.
4. **Soft and rounded.** Generous radii (`radius-xl` windows, `radius-lg` tiles, pill chips), soft shadows, no hard outlines.
5. **Original.** No logos, icons, wallpapers or exact layouts copied from Windows, macOS, PostHog or anyone else.

## Content voice
- Plain, first person, confident: "I build websites, web apps and mobile apps."
- Facts from the resume only. No invented numbers or testimonials.
- Sentence case everywhere ("How I Built This" is the one title-case name, because it's a window name).
- Buttons say what happens: "Contact me", "Open in new tab", "Launch Simulator".

## Color
- **Ground:** the wallpaper gradient, `linear-gradient(160deg, sky-top 0%, sky-mid 38%, sky-bottom 100%)`, plus two soft decorative discs (white at 18%, ink at 16%).
- **Surfaces:** `glass` (windows), `glass-strong` (Start menu, info panel), `glass-dock`, `glass-tile`. Always pair glass with `backdrop-filter: blur(var(--blur-window))` and a 1px `edge` border.
- **Text:** `ink` for headings, `ink-muted` for body, `ink-subtle` for window titles, `accent` for the role line and links. All pass 4.5:1 on glass.
- **Action:** `navy` for the primary button and the Start button; `hover-fill` / `press-fill` for secondary controls.
- **Project tiles:** `tile-terminal` (Space Trader), `tile-board` (Card Log), `light-close` (Northwind). New projects pick from these or add a tile token.
- **Window controls:** `light-close`, `light-min`, `light-max` dots, each with an aria-label. Color alone never carries meaning; the order is always close, minimize, maximize.

## Type
Manrope throughout (Google Fonts, weights 500–800). Four working sizes: `display-name` 44, `window-heading` 28, `role` 19, `body` 16; plus `body-sm` 14, `label` 13 and `window-title` 14. Nothing below 13px.

## Layout
- Desktop icons: a column at `space-8` from the top-left, `space-4` apart, 100px wide.
- Windows open at about 720px wide, offset so the icon column stays visible. Body padding `space-10`.
- The dock floats centered, `16px` above the bottom edge.
- Stacking order uses the `z-*` tokens: desktop < window < focused window < dock < Start menu < welcome.
- **Phones (under 768px):** icons become a 3-column grid, windows open full screen with a back bar, and the dock stays at the bottom. No dragging.

## Iconography
Inline stroke icons, 24px grid, 1.8px stroke, round joins, drawn for this system (person, terminal, board, database, document, envelope). No emoji. Icons on neutral tiles use `navy`; on colored tiles `on-dark` or `tile-terminal-ink`.

## Motion
One motion only: windows scale from 96% and fade in over 160ms when they open. It's off under `prefers-reduced-motion`.

## Accessibility
- Every control is a real `<button>` or `<a>`, with the `focus-ring` shadow on `:focus-visible`.
- Icon-only controls (the window dots) have aria-labels.
- Windows are dialogs with a labelled title, Escape closes the focused one, and focus moves into a window when it opens.
- Touch targets are at least 44px. The window dots are 14px visuals inside 28px hit areas.

## Components
Button, DesktopIcon, Window, ProjectWindow, EmbedFallback, Walkthrough, Dock, StartMenu, WelcomeScreen. Each has a guideline and a live preview. Shared styles are in `components/bundle.css`, which uses only tokens.
