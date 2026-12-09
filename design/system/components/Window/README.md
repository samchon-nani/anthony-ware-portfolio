# Window
A window is a frosted panel that holds one thing: About Me, Contact, How I Built This or a project.

- `glass` surface with `blur-window`, a 1px `edge`, `radius-xl`, and the `shadow-window` shadow when focused (`shadow-window-idle` when not).
- Title bar, 46px: the close, minimize and maximize dots on the left (28px hit areas, aria-labels), and the title centered in `window-title`.
- Body padding `space-10`.
- **States:** focused (on top, full shadow), idle (behind, lighter shadow, faded title), maximized (fills the desktop above the dock, corners stay rounded), minimized (hidden, and its dock button stays).
- Opening an already-open window focuses it. Escape closes the focused window. Opens with the one motion: scale from 96% plus fade over 160ms.
- Each window has a URL (`/projects/<slug>` or `/?open=<id>`).
