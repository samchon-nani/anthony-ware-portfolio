# Desktop Portfolio: Design Brief

- **Owner:** Anthony Ware
- **Date:** 6 Dec 2026
- **Status:** Approved by Anthony, 8 Dec 2026
- **Source:** the Q&A recorded in the process log
- **Update, 9 Dec 2026:** the site and the Card Log guest demo have both launched. The brief below is kept as it was approved, with notes where things have moved on.

## 1. Intent

A personal portfolio site for recruiters hiring **full stack web developers with AI build experience** (React, TypeScript, Next.js, Laravel). It looks and behaves like a computer desktop. Each project opens as a live site inside a window on the page, so visitors never leave or open new tabs.

**Why:** Anthony wants a site that is always current and recruiter-ready. The site also shows how he works: this project is run like a client job (idea, design, prototype, build, launch) with AI as a partner, and that process is published on the site as evidence of AI-assisted development.

## 2. Goals, non-goals, anti-goals

**Goals**
- Within about 30 seconds, a recruiter knows who Anthony is, what role he wants, his core stack, and how to contact him.
- Each project can be tried live, with a short explanation of why it was built and what it proves.
- Adding a future project takes minutes: one entry in one list file, then push.
- The build process (this brief, the Q&A, design artifacts) is visible on the site.

**Non-goals (for version 1)**
- A content management dashboard (Sanity). It can be added later.
- Showing the resume. That's decided later.
- Blog, analytics dashboards, sound effects, multiple desktop themes.

**Anti-goals (failure even if it works)**
- A recruiter has to hunt for basic info, or waits on an animation before seeing it.
- A project window opens blank or onto a login wall with no way forward.
- It feels like a copy of a specific existing OS or brand (PostHog, Windows, macOS). The style is inspired by desktop interfaces but original.
- Unusable on a phone.

## 3. Experience

### 3.1 Welcome screen
A computer-style "login" welcome shows Anthony's name and role. It lasts about 1–2 seconds, or until one click or key press, then leads into the desktop. It's skippable and is skipped entirely under reduced-motion settings. On return visits in the same session it is skipped.

### 3.2 Desktop
After the welcome, **About Me** is already open as a window.

- **About Me:** open on load, plus a desktop icon. Name, role, summary, key skills, contact buttons. Exact content is decided in the Design stage, drawn from the resume.
- **Space Trader Terminal:** desktop icon. Opens a project window.
- **Card Log:** desktop icon. Opens a project window (guest demo).
- **Northwind API:** desktop icon. Opens a project window.
- **How I Built This:** desktop icon. Opens the process log and this brief, formatted for reading.
- **Contact:** desktop icon. Email, LinkedIn, GitHub (no phone number on the site).
- **Start menu:** a taskbar button. Opens the Projects folder (every project, including future ones), About Me, Contact, How I Built This.
- **Taskbar:** along the bottom edge. Start button, one button per open window, clock.

### 3.3 Windows
- Can be opened, focused (brought to front), dragged, resized, minimized to the taskbar, maximized and closed.
- Several can be open at once. Opening an already-open item focuses it.
- Fully usable by keyboard: icons and taskbar buttons are focusable, Enter opens, Escape closes the focused window, and focus moves into a window when it opens.

### 3.4 Project windows
The live site runs inside the window (iframe), with a collapsible info panel on the side:
- Why I built it (1–3 sentences)
- Tech stack
- What it proves to a recruiter
- Links: open live site in a new tab, GitHub repo(s)

**Fallback:** if a site fails to load in the window, or is known not to embed, the window shows the info panel plus an "Open in new tab" button instead of a blank frame.

### 3.5 Projects (version 1)

- **Space Trader Terminal.** Live at https://space-trader-eight.vercel.app/terminal. Stack: Next.js, React, TypeScript, Tailwind. A retro terminal client for the SpaceTraders public API. It shows a rich front end on a third-party API, with secure server routes. It has a no-account simulator, which suits recruiters.
- **Card Log.** Live at https://shortcut-duplicate-test.vercel.app/ (guest demo entry point once built). Stack: Next.js, React, TypeScript, Tailwind, Supabase. A Shortcut-style kanban board, built solo: auth, roles, database, accessible drag and drop.
- **Northwind API.** Live at https://northwind-api-frontend-iota.vercel.app/. Stack: Laravel 13, PHP, PostgreSQL, Next.js, Swagger, Docker. A versioned REST API with tests and docs, built on Microsoft's sample Northwind database. Its free host sleeps, and the front end already shows a wake-up screen.

GitHub links are on the resume: github.com/samchon-nani/space-trader, /shortcut-duplicate-test, /northwind-api, /northwind-api-frontend.

### 3.6 Phones and small screens
Below tablet width, windows open full screen, one at a time, with a back/close bar. The desktop becomes a grid of icons, and the taskbar stays at the bottom. No dragging or resizing on phones.

## 4. Constraints and known risks
- All 3 sites currently send no headers that block embedding (checked 6 Dec 2026). A future project that does gets the fallback.
- **Logins inside windows can fail** in browsers that block cookies for embedded sites (Safari especially). Recruiter paths must not need a login inside a window: Space Trader uses its simulator, and Card Log uses the guest demo.
- **Card Log guest demo is a separate task** (*done, 9 Dec 2026*) in the Card Log project: a "Try the demo" entry that opens a sample board with no login and resets itself. Until it ships, Card Log's window shows the info panel with a short walkthrough (screenshots) and "Request access."
- Hosting: Vercel, free tier. A custom domain is optional.

## 5. Approaches considered

- **A. Next.js + React + TypeScript + Tailwind on Vercel. Projects in one typed list file. Process log as Markdown.** Matches the resume stack, so the code itself is a portfolio piece. Adding a project means editing one file and pushing. **Chosen** by Anthony.
- **B. A plus a Sanity content manager.** Dashboard editing and shows Sanity skill, but more setup and another service for a list only Anthony edits. Deferred, can be added later.
- **C. Laravel + React (Inertia).** Shows Laravel, but needs a paid server and is heavy for a display site. Northwind already proves Laravel. Rejected.
- **Plain HTML.** Easiest, but shows none of the stack. Rejected.

## 6. Process: how this gets made
1. **Idea** (done): a recorded Q&A in the process log.
2. **Design:** fill Anthony's Design System page (colors, type, icons, window, taskbar and button components), then build a clickable prototype on a design canvas: welcome screen, desktop with About Me open, a project window with the info panel, Start menu, phone layout. About Me content is settled here. Anthony approves the prototype before any code.
3. **Build:** implement from the approved prototype, test by hand and with automated tests, and publish the code on GitHub.
4. **Launch:** deploy to Vercel, then add the process log and design artifacts to "How I Built This."

Each stage appends to the process log.

## 7. Settled after review
A reviewer read this brief as the builder. These are the gaps they found and how each was settled. *Claude's call* items are open to change.

1. **Launch doesn't wait for the Card Log guest demo.** *Claude's call.* Each project in the list file has a `mode`: `live` (iframe), `walkthrough` (screenshots + info panel) or `link` (info panel + open in new tab). Card Log starts as `walkthrough`. When the demo ships, changing one word switches it to `live`. "Request access" opens the Contact window. No forms and no backend. *Update: the demo shipped on 9 Dec 2026, and Card Log is now `live`.*
2. **Every window has its own shareable link**, for example `/?open=card-log` or `/projects/card-log`. Opening a link goes straight to the desktop with that window open and skips the welcome screen. Each project gets its own page title and preview image for sharing. *Claude's call.*
3. **"How I Built This" content:** the process log, this brief and design screenshots are copied into the site's repo as Markdown and images. The public version is a lightly edited copy of the log: same decisions and Q&A, cleaned up for reading. *Claude's call.*
4. **Design hand-off:** the Design System's colors, fonts and spacing become the site's Tailwind settings directly. The prototype canvas is the visual and interaction reference, and components are rebuilt in React to match it. *Claude's call.*
5. **Desktop vs. Start menu:** each project in the list file has `featured: true/false`. Featured projects get a desktop icon, and every project appears in the Start menu's Projects folder. The 3 current projects are featured. *Answered by Anthony's earlier direction.*
6. **Space Trader start URL:** /terminal loads a "How to play" screen with a **Launch Simulator** button (no login needed) above the live-login options. *Anthony's decision:* keep it as it is. **Flagged for the Build stage's testing:** check that the How to play screen and the Launch Simulator button are visible without scrolling inside a project window, on desktop and phone. If they aren't, discuss a direct simulator link then.

## 8. Decided vs. left to the builder
**Decided:** everything in sections 1–6.

**Settled in the Design stage:** the visual style (colors, type, icon style, how retro or modern), the About Me copy, the welcome screen's look.

**Left to the builder:** the window-management implementation (hand-built or a drag/resize library), test tooling, file structure, and how the Markdown is rendered.
