# Desktop Portfolio: Design Stage Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to work through this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce an approved visual design (a filled Design System plus a clickable prototype) that the Build stage can implement without guessing.

**Architecture:** Design tokens and components live in Anthony's existing Design System artifact (slug `60dd5ef5-69e4-4ce4-9d28-6ce488ce2224`). Screens are composed on a new Design canvas artifact as artboards that link to each other, so the prototype can be clicked through like a Figma prototype. Every decision is appended to `process-log.md`.

**Tools:** claude-artifacts Design System type, Design (canvas) type, the resume for About Me copy.

**Spec:** `docs/2026-12-06-desktop-portfolio-design.md` (approved 8 Dec 2026)

**Scope note:** The Build stage gets its own plan, written after Task 5 is approved, so it can name real tokens and components.

## Global Constraints
- Audience: recruiters hiring a full stack web developer (React, TypeScript, Next.js, Laravel) with AI build experience.
- Inspired by desktop interfaces but original: no copying of PostHog, Windows, macOS or any brand's logos, artwork or exact look.
- A recruiter sees name, role, core stack and contact within about 30 seconds. The welcome screen lasts 1–2 seconds or one click.
- No phone number on the site.
- Must have a phone layout: full-screen windows, icon grid, taskbar at the bottom.
- Text contrast meets WCAG AA. Every interactive component has a visible focus state.

## Review Focus
1. **Long project names and future projects:** the icon labels and Start menu must hold a 30-character name and 10+ projects without breaking. Task 3 includes an overflow sample.
2. **Small laptop (1280×720):** About Me plus one project window must fit without covering the taskbar. Task 4 includes a 1280×720 artboard.
3. **Project site taller than its window:** the iframe area scrolls inside the window, and the window chrome never scrolls away. Shown in Task 4.
4. **Embed failure:** the fallback state ("Open in new tab" + info panel) is designed, not improvised. Task 3 component, Task 4 artboard.
5. **Dark site inside the window:** Space Trader is dark amber. Window chrome must stay readable next to it. Checked on the Task 4 project window artboard.

---

### Task 1: Pick a style direction
**Produces:** one chosen direction (name, 3–5 colors, display + text font, icon style) recorded in `process-log.md`.

- [ ] Show Anthony 3 distinct directions side by side on a scratch canvas. Each one is a small desktop thumbnail with an open About Me window. Example directions: a modernized retro desktop, a clean modern glass desktop, a bold colorful desktop.
- [ ] Anthony picks one, or mixes parts of them. Record the pick and the reasons in the process log as Q8.

### Task 2: Draft About Me and Contact copy
**Produces:** final About Me and Contact text.

- [ ] Draft from the resume: name, headline ("Full stack web developer" + AI build line), a 2–3 sentence summary, key skills grouped (front end, back end, AI tools), 4+ years at Midwestern Interactive, open to remote/hybrid/on-site/relocation, and links (email, LinkedIn, GitHub).
- [ ] Draft the info panel copy for each of the 3 projects (why, stack, what it proves, links), using spec §3.5.
- [ ] Anthony edits and approves. Record as Q9 in the process log.

### Task 3: Fill the Design System
**Consumes:** Task 1 direction. **Produces:** tokens and components that Task 4 uses by name.

- [ ] Read the Design System type's instructions (`describe_type 23336be2-ea67-47fa-abc1-ead8c645a326`).
- [ ] Tokens: colors (light theme required; dark only if the direction needs it), type scale, spacing, radius, shadows, z-layers (desktop < window < focused window < start menu < welcome).
- [ ] Components, each with states: Desktop Icon (default, hover, selected, focus, long label), Window (focused, unfocused, maximized, minimized-to-taskbar), Project Window info panel (open, collapsed), Embed Fallback, Walkthrough (Card Log screenshots + Request access), Taskbar + Taskbar Button (active, inactive), Start Menu + Projects folder (3 items, 12 items overflow), Button (primary, secondary, focus), Welcome Screen.
- [ ] README: how the desktop metaphor works, and the do's and don'ts (originality rule, recruiter-first).

### Task 4: Build the clickable prototype
**Consumes:** Task 3 components, Task 2 copy. **Produces:** a Design canvas artifact whose artboards link together.

Artboards (desktop 1440×900 unless noted):
- [ ] A1 Welcome screen → click goes to A2
- [ ] A2 Desktop with About Me open (also at 1280×720)
- [ ] A3 Space Trader window open, info panel expanded, dark site inside the light chrome
- [ ] A4 Card Log window in walkthrough mode, Request access → A7
- [ ] A5 Northwind window showing the wake-up screen state
- [ ] A6 Start menu open with the Projects folder
- [ ] A7 Contact window
- [ ] A8 Embed fallback window
- [ ] A9 How I Built This window
- [ ] P1–P3 Phone (390×844): icon grid, full-screen About Me, full-screen project window

### Task 5: Review and approve
- [ ] Walk Anthony through the prototype from A1 to P3. Collect changes, apply them, repeat until approved.
- [ ] Take screenshots of the final artboards for the "How I Built This" window, and log the approval and any changes in `process-log.md`.
- [ ] Write the Build stage plan (writing-plans) from the approved design.
