import type { Project } from './types';

export const projects: Project[] = [
  {
    id: 'space-trader',
    slug: 'space-trader',
    name: 'Space Trader Terminal',
    shortName: 'Space Trader',
    featured: true,
    mode: 'live',
    url: 'https://space-trader-eight.vercel.app/terminal',
    tile: 'terminal',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    what: 'A retro, text-style screen for playing SpaceTraders, an online space trading game that developers build their own screens for.',
    why: 'SpaceTraders provides the game and leaves the design up to you. I wanted to create a futuristic, text-based look, with a market screen that lists live buy and sell prices.',
    shows:
      "A detailed front end with switchable color themes, built on another company's API, with players' login tokens handled securely on the server.",
    tryIt: 'Choose Launch Simulator. No login needed.',
    // The site puts Launch Simulator about 780px down, so a shorter window scales the frame to fit.
    frameMinHeight: 800,
    links: [
      { label: 'Live site', href: 'https://space-trader-eight.vercel.app/terminal' },
      { label: 'GitHub', href: 'https://github.com/samchon-nani/space-trader' },
    ],
  },
  {
    id: 'card-log',
    slug: 'card-log',
    name: 'Card Log',
    shortName: 'Card Log',
    featured: true,
    mode: 'live',
    url: 'https://shortcut-duplicate-test.vercel.app/demo',
    tile: 'board',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    what: "A board for tracking work, where you drag cards from column to column (a kanban board). It's inspired by project tools like Shortcut, and I use it myself.",
    why: 'To show I can build a complete app on my own, from the screens to the database.',
    shows:
      'Drag and drop that works by mouse, touch or keyboard. Accounts are invite-only, with user and admin roles and a way to request access. It has light and dark themes and runs on a Supabase database.',
    tryIt: 'Open the guest demo and start dragging cards. No login needed.',
    links: [
      { label: 'GitHub', href: 'https://github.com/samchon-nani/shortcut-duplicate-test' },
      // Internal: the app routes this to the Contact window; mailto is the no-JS fallback.
      { label: 'Request access', href: 'mailto:ware.d.anthony@gmail.com' },
    ],
  },
  {
    id: 'northwind',
    slug: 'northwind',
    name: 'Northwind API',
    shortName: 'Northwind API',
    featured: true,
    mode: 'live',
    url: 'https://northwind-api-frontend-iota.vercel.app/',
    tile: 'api',
    stack: ['Laravel 13', 'PHP', 'PostgreSQL', 'Next.js', 'TypeScript', 'Swagger', 'Docker'],
    what: "A product catalog API (a service other apps can pull data from), with interactive docs and its own website. It uses Northwind, Microsoft's sample store database.",
    why: 'To build and test an API from scratch and go deeper with Laravel. Using a ready-made database let me focus on the API itself.',
    shows:
      'A versioned Laravel REST API with filtering, pagination, validation, rate limiting, PHPUnit tests and Swagger docs, deployed with Docker.',
    headsUp: 'The free server goes to sleep when no one is using it, so the first load can take a few seconds.',
    links: [
      { label: 'Live site', href: 'https://northwind-api-frontend-iota.vercel.app/' },
      { label: 'API code', href: 'https://github.com/samchon-nani/northwind-api' },
      { label: 'Website code', href: 'https://github.com/samchon-nani/northwind-api-frontend' },
    ],
  },
];
