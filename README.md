# Anthony Ware — Desktop Portfolio

A personal portfolio that looks and works like a computer desktop. Recruiters land on a short welcome card, then a desktop with **About Me** open. Each project opens **inside a window** as the real, live site, with an info panel beside it. Nothing opens in a new tab unless you ask it to.

Live site: **https://anthony-ware-portfolio.vercel.app**

## What's on the desktop

- **About Me**, **Contact** and **How I Built This** windows.
- One window per project. A project can be:
  - `live`: the deployed site runs inside the window.
  - `walkthrough`: a set of screenshots, for apps that need a login.
  - `link`: an info panel and an "Open in new tab" button, for sites that can't be embedded.
- Every project has its own link, for example `/projects/space-trader`. It opens the desktop with that project already open, so it can be shared.
- On phones the desktop becomes a home screen. Windows open full screen with a Back button.

## How it was built

The site went from idea to design to build with AI help, and the whole process is shown in the **How I Built This** window:

- **Process log:** [`content/process-log.md`](content/process-log.md) records every question, answer and decision.
- **Design brief:** [`content/design-brief.md`](content/design-brief.md).
- **Design System:** [`design/system/`](design/system/).
- **Prototype screens:** [`design/prototype/`](design/prototype/).

The design source files are in [`design/`](design/). The design tokens in `design/tokens.json` are turned into CSS variables by `npm run tokens`.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · react-rnd · react-markdown · Vitest + React Testing Library · Playwright + axe · Lighthouse · Vercel

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` / `npm start` | Builds and serves the production site |
| `npm test` | Runs the unit tests (Vitest) |
| `npm run test:e2e` | Runs the browser tests (Playwright) at desktop and phone sizes. They build and serve the site on port 3000 first. |
| `npm run tokens` | Regenerates `src/styles/tokens.css` from `design/tokens.json` |

Some tests load the real project sites. They are tagged `@live`. To skip them when you're offline, run `npx playwright test --grep-invert @live`.

To test a deployed copy instead of your machine, set `BASE_URL`, for example `BASE_URL=https://example.vercel.app npx playwright test`.

## Add a project

Add one entry to `src/content/projects.ts`. Nothing else needs to change.

```ts
{
  id: 'my-app',
  slug: 'my-app',               // URL: /projects/my-app
  name: 'My App',               // window title
  shortName: 'My App',          // icon label (30 characters or fewer)
  featured: true,               // true = desktop icon; every project is also listed in the Start menu
  mode: 'live',                 // 'live' | 'walkthrough' | 'link'
  url: 'https://my-app.vercel.app/',
  tile: 'neutral',              // icon style: 'terminal' | 'board' | 'api' | 'neutral'
  stack: ['React', 'TypeScript'],
  what: 'One sentence on what it is.',
  why: 'Why you built it.',
  shows: 'What it shows about your skills.',
  tryIt: 'Optional: what to click first.',
  headsUp: 'Optional: anything a visitor should know.',
  links: [{ label: 'Code', href: 'https://github.com/...' }],
  // screenshots: [{ src: '/screenshots/my-app-1.png', caption: '...' }], // required for 'walkthrough'
  // frameMinHeight: 800, // optional: shrink the site to fit when a window is shorter than this
}
```

For `live` mode the site must allow being shown inside another page, so it must not send an `X-Frame-Options` header or a `frame-ancestors` rule that blocks this. If the site doesn't load within 8 seconds, or the visitor is offline, the window shows a fallback with an "Open in new tab" button instead.

## Accessibility

Everything works with a keyboard: Tab, Enter to open, Escape to close, and focus returns to where you were. Text meets a 4.5:1 contrast ratio. There is one animation (a window opening), and it turns off when the visitor's device is set to reduce motion. Automated axe checks run in the browser test suite.
