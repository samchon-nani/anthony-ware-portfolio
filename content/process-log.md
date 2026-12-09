<!-- draft: awaiting Anthony's review -->
# How I built my personal site: process log

**Started:** 6 Dec 2026

- **1. Idea:** Q&A with Claude, recorded below. Done (brief approved 8 Dec 2026).
- **2. Design:** a Design System and a clickable prototype canvas. Done (prototype approved 8 Dec 2026).
- **3. Build:** code, built from the approved prototype. In progress.
- **4. Launch:** deployed on Vercel. Not started.

## Idea

### The starting idea
A personal site that looks like a computer desktop. Each of my projects (3 sites on Vercel so far) opens in a window inside the page, so visitors never have to jump between tabs or sites.

### Q&A

#### Q1. Who is the one person you most want to land on this site, and what should they do after looking around?
> Recruiters. I want to keep it updated with projects I work on in the future, so I always have a site that's up to date and looks good.

What this tells us:
- **Audience:** recruiters and hiring managers.
- **Job of the site:** always current and always ready, not a one-off launch.
- **Design implication:** adding a new project has to be quick and easy, or the site will go stale.

#### Q2. What kind of role are you aiming for?
> Full stack web developer with AI build experience. I use React, TypeScript, Laravel and more. I like the idea of a window opening with About Me when you load in, like the welcome screen you see when you log in to a computer.

What this tells us:
- **Target role:** full stack web developer with AI build experience.
- **Stack to show:** React, TypeScript, Laravel, and more.
- **First impression:** a computer-style "log in" welcome that leads into the desktop with About Me already open.
- **Claude's suggestion (to confirm):** keep the welcome short and skippable (about 1–2 seconds, or one click), so a recruiter reaches the About window right away.
- **Why AI experience matters here:** this process log is itself evidence of it, so it should be easy to find on the desktop.

#### Q3. Tell me about your 3 projects: link, what it does, and what a recruiter should take away.
> All three get desktop icons, since they're the same three on my resume. Future projects and descriptions can go in a Projects folder under the Start button.

- **Space Trader Terminal.** I found the SpaceTraders.io API and liked the idea of a retro console-style game with a futuristic look. Building on someone else's API puts no limits on the front end. Ideas include a text-based game and a marketplace that tracks price differences like a stock site. *What it proves:* building a rich front end on a third-party API (Next.js, React, TypeScript, Tailwind), with secure server routes.
- **Card Log** (a Shortcut-style board). I wanted to show I can do a full stack build on my own: draggable cards plus a Supabase database. I use it myself and I'm still adding features. *What it proves:* solo full stack work: auth, roles, database, drag and drop, accessibility.
- **Northwind API.** I used Microsoft's free Northwind database so I could focus on building and testing API calls correctly from scratch, and learn more Laravel. *What it proves:* back end work: a versioned Laravel REST API, tests, Swagger docs and a Docker deploy.

**Recon by Claude:**
- All 3 sites currently **allow being shown inside a window**. None of them sends a header that blocks embedding.
- **Card Log is invite-only.** A recruiter who opens it will hit a login screen they can't get past.
- Logging in *inside* a window can fail in some browsers (Safari especially), because they block cookies for sites shown inside other sites. This affects Card Log, and Space Trader for logged-in play. Space Trader's no-account simulator is unaffected.
- **Northwind's API sleeps on free hosting**, so its window may show the wake-up screen for a few seconds first. That's fine and already handled.

Decisions D1 to D10 came out of this stage. The full list is under All decisions.

#### Q4. How should a recruiter experience Card Log, since it's invite-only?
> Add a guest demo.

The guest demo is built inside the Card Log project, so it's tracked as a separate task from this site.

### Proposed desktop contents (Claude, to confirm)
- **About Me:** open on load, plus an icon. Name, role, summary, key skills, contact buttons.
- **Space Trader Terminal:** desktop icon. Live site plus info panel.
- **Card Log:** desktop icon. Live site (guest demo) plus info panel.
- **Northwind API:** desktop icon. Live site plus info panel.
- **How I Built This:** desktop icon. This process log, nicely formatted.
- **Contact:** desktop icon. Email, LinkedIn, GitHub.
- **Start menu:** in the taskbar. Projects folder (all projects, future ones too), About, Contact.
- **Taskbar:** bottom of the screen. Open windows, clock.

#### Q5. Anything wrong or missing in the desktop contents?
> I like all that. What goes in About Me gets decided when we get there.

D11: The desktop contents above are approved. About Me's exact content is decided in the Design stage.

### Approaches: how to build it (Claude's options)
- **A (recommended):** Next.js + React + TypeScript + Tailwind on Vercel. Projects live in one typed list file in the code. The process log is a Markdown page. *Trade-offs:* the same stack as my other projects and resume, so the code is a portfolio piece too. Adding a project means editing one file and pushing, which Vercel deploys automatically.
- **B:** Same as A, plus Sanity as a content manager for projects and About Me. *Trade-offs:* edit content in a dashboard without touching code, and it shows Sanity skill. More setup, and a second service to keep alive, for a list only I edit. Can be added later.
- **C:** Laravel + React (Inertia). *Trade-offs:* it shows Laravel, but needs a server instead of free Vercel hosting. Heavy for a mostly static site, and Northwind already proves Laravel.

Dropped: plain HTML. Easiest to build, but shows none of my stack to a recruiter.

#### Q6. Which way should we build it?
> Go with A.

D12: Build with Next.js + React + TypeScript + Tailwind on Vercel.

### Design brief and review
- Claude wrote the full design brief. It is in this window under Design brief.
- A second AI agent reviewed it as "the developer who has to build this" and raised 6 gaps. Claude settled 5 of them, and they're marked in the brief for my review.
- **Q7. How does a recruiter reach Space Trader's no-login simulator?**
  > The terminal's home screen explains it: there's a Launch Simulator button. Keep it as it is for now, and flag it as a test item for the build.
- D13: Space Trader stays as it is. Flagged as a test item: Launch Simulator must be visible inside the window without scrolling.

### Open questions
- Whether the resume appears on the site.
- The design brief was approved on 8 Dec 2026.

## Design

Two design artifacts came out of this stage: a Design System (colors, type, spacing, components) and a clickable prototype canvas. Both are linked at the top of this window.

### Task 1: Style direction (8 Dec 2026)
Claude drew three original directions on the canvas, each showing the same desktop with About Me open, so they could be compared like for like:

- **A, Retro Workstation.** A classic beveled desktop, sturdy, a nod to old computers. Dotted sage-teal desktop, putty windows, deep blue title bar, brick-red button. IBM Plex Mono and IBM Plex Sans.
- **B, Modern Glass.** Soft, polished, current. Warm sunrise wallpaper, frosted white windows, deep blue buttons, floating dock. Manrope.
- **C, Bold Blocks.** Loud, playful, confident. Yellow grid desktop, black outlines, hard shadows, coral, blue and mint accents. Space Grotesk and Inter.

The About Me text on these was a first draft from the resume. Task 2 finalized it.

#### Q8. Which direction, or which parts of each?
> I like the style of the Modern Glass.

D14: The visual direction is **B, Modern Glass**: frosted windows on a warm sunrise wallpaper, rounded corners, a floating dock-style taskbar, and Manrope type.

### Task 2: Copy (8 Dec 2026)
Claude drafted About Me, Contact and the 3 project info panels from the resume.

#### Q9. Edits to the draft copy?
> Looks good.

D15: The drafted copy is approved as written. That includes the public email, the "Carl Junction, MO" location and the three highlights.

### Task 3: Design System (8 Dec 2026)
Claude filled the Design System page, now titled **Anthony Ware Desktop**:
- **Brand book:** who it's for, 5 principles (recruiter first, glass over a warm sky, one loud thing per screen, soft and rounded, original), voice, color, type, layout, icons, motion and accessibility rules.
- **Tokens:** 27 colors, 7 text styles (Manrope), 7 spacing steps, 7 radii, 5 shadows (including the focus ring), 2 blur values and 6 stacking layers.
- **9 components**, each with guidelines and a live preview: Button, DesktopIcon, Window, ProjectWindow, EmbedFallback, Walkthrough, Dock, StartMenu, WelcomeScreen.
- **Edge cases built into the previews:** a 34-character project name, a Start menu with 7 projects that scrolls, a window that can't load a site, and Card Log's walkthrough state.
- A cover in the system's colors.

#### Q10. Any changes to the Design System before the prototype?
> Build the prototype.

### Task 4: Clickable prototype (8 Dec 2026)
Claude connected the Design System to the canvas and built a prototype page: 13 linked screens plus one shared Desktop component (wallpaper, icons, dock), so every screen stays consistent.

- **A1 Welcome:** a log-in style card with Enter. Covers the first impression.
- **A2 Desktop + About Me:** the full About Me from the approved copy. Covers the 30-second recruiter check.
- **A3 Space Trader:** a live-site stand-in plus info panel. Covers "Launch Simulator visible without scrolling" (test item D13).
- **A4 Card Log:** a walkthrough strip plus Request access. Covers the invite-only project (D10).
- **A5 Northwind:** the wake-up screen plus info panel. Covers the sleeping free server.
- **A6 Start menu:** the Projects folder, long names, a scrolling list. Covers future projects.
- **A7 Contact:** email with Copy, LinkedIn, GitHub. No phone number.
- **A8 Embed fallback:** "Opens best in its own tab". Covers a site that can't be embedded.
- **A9 How I Built This:** a stage tracker plus the recorded Q&A. Shows the AI process as portfolio evidence.
- **A2b Small laptop:** About Me plus Space Trader at 1280×720. Fits above the dock, and the info panel starts collapsed.
- **P1 to P3 Phone:** the icon grid, a full-screen About Me, and a project with a pull-up sheet.

Every icon, dock button, Start menu row and close dot links to the right screen in Play mode.

#### Q11. Changes to the prototype before approval?
> Approve the prototype.

D16: The prototype is approved as built (8 Dec 2026). The Design stage is done.

Screenshots of the approved screens for this window are captured during the Build stage, from the canvas and from the real site, so they show the final result.

## Build

In progress. The site is being built from the approved prototype: Next.js, React, TypeScript and Tailwind, with automated tests, and published as open source on GitHub. This section is filled in as the build stage finishes.

## Launch

Not started. The plan is to deploy to Vercel, then add the finished process log and the design artifacts to this window.

## All decisions

- **D1.** Run the project as idea, design, prototype, build. *Why:* it mirrors a real client process and becomes a portfolio piece. *Made by:* me.
- **D2.** Brainstorm in a recorded Q&A. *Why:* it keeps a trail of how decisions were made. *Made by:* me.
- **D3.** The main audience is recruiters. *Why:* they're who the site needs to convince. *Made by:* me.
- **D4.** Target role: full stack developer (React, TypeScript, Laravel) with AI build experience. *Why:* every part of the site should support this. *Made by:* me.
- **D5.** A welcome screen like logging in, then the About Me window opens. *Why:* a memorable first impression with key info up front. *Made by:* me.
- **D6.** Adding a project means one entry in a list. *Why:* it keeps the site easy to update. *Made by:* Claude, to confirm.
- **D7.** Space Trader, Card Log and Northwind each get a desktop icon. *Why:* they match the resume. *Made by:* me.
- **D8.** Future projects live in a Projects folder in the Start menu. *Why:* room to grow without cluttering the desktop. *Made by:* me.
- **D9.** Each project window shows the live site plus a short info panel (why, stack, links to code). *Why:* recruiters see the "why," not just the app. *Made by:* Claude, to confirm.
- **D10.** Card Log gets a guest demo: a "Try the demo" button that opens a sample board with no login and resets itself. *Why:* recruiters can drag cards right away instead of hitting an invite-only login. *Made by:* me.
- **D11.** The proposed desktop contents are approved. About Me's exact content is decided in the Design stage. *Made by:* me.
- **D12.** Build with Next.js, React, TypeScript and Tailwind on Vercel. *Made by:* me.
- **D13.** Space Trader stays as it is. Launch Simulator must be visible inside the window without scrolling, and that is flagged as a test item. *Made by:* me.
- **D14.** The visual direction is Modern Glass: frosted windows on a warm sunrise wallpaper, a floating dock and Manrope type. *Made by:* me.
- **D15.** The drafted copy is approved as written. *Made by:* me.
- **D16.** The prototype is approved as built. *Made by:* me.
