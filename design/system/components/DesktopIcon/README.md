# DesktopIcon
A desktop icon opens one window: About Me, a project, How I Built This or Contact.

- 56px tile (`radius-lg`, `shadow-icon`) above a white label with a soft shadow, 100px wide.
- Tiles: `tile-neutral` for site windows, and one color tile per project (`tile-terminal`, `tile-board`, `tile-api`).
- States: hover lifts the tile 2px, selected adds a `select-fill` halo, and focus shows the `focus-ring`.
- Labels wrap to two lines, then truncate. A project needs a short name (30 characters at most).
- One click selects the icon, and a double click or Enter opens it. On touch, a single tap opens it.
- Only projects with `featured: true` get a desktop icon. All projects are listed in the Start menu.
