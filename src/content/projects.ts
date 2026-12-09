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
    what: 'A retro terminal client for the public SpaceTraders game API.',
    why: "I wanted to build on someone else's API with no limits on the front end. A console-style game with a futuristic look let me try a text-based game and a market view that tracks price differences like a stock site.",
    shows:
      'A rich, themeable front end on a third-party API, with server routes that keep player tokens out of reach of page scripts.',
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
    mode: 'walkthrough',
    url: 'https://shortcut-duplicate-test.vercel.app/',
    tile: 'board',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    what: 'A kanban board for tracking work, inspired by tools like Shortcut. I use it myself.',
    why: 'To show I can do a full stack build on my own, from the UI to the database.',
    shows:
      'Drag and drop by mouse, touch or keyboard, invite-only accounts with user and admin roles, access requests, and light and dark themes, on a Supabase database.',
    tryIt: 'Walkthrough for now. Guest demo coming soon.',
    links: [
      { label: 'GitHub', href: 'https://github.com/samchon-nani/shortcut-duplicate-test' },
      // Internal: the app routes this to the Contact window; mailto is the no-JS fallback.
      { label: 'Request access', href: 'mailto:ware.d.anthony@gmail.com' },
    ],
    // Placeholders until real screenshots are added at launch (Task 11).
    screenshots: [
      { src: '/screenshots/card-log-1.svg', caption: 'Placeholder, real screenshot coming soon: drag cards between columns' },
      { src: '/screenshots/card-log-2.svg', caption: 'Placeholder, real screenshot coming soon: card details, notes and activity log' },
      { src: '/screenshots/card-log-3.svg', caption: 'Placeholder, real screenshot coming soon: user and admin roles, access requests' },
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
    what: "A read-only product catalog API with interactive docs and a separate front end, built on Microsoft's sample Northwind database.",
    why: 'To practice building and testing API calls correctly from a fresh start, and to go deeper with Laravel, using a ready-made database so I could focus on the API.',
    shows:
      'A versioned Laravel REST API with filtering, pagination, validation, rate limiting, PHPUnit tests and Swagger docs, deployed with Docker.',
    headsUp: 'The free server sleeps, so the first load can take a few seconds.',
    links: [
      { label: 'Live site', href: 'https://northwind-api-frontend-iota.vercel.app/' },
      { label: 'API repo', href: 'https://github.com/samchon-nani/northwind-api' },
      { label: 'Front-end repo', href: 'https://github.com/samchon-nani/northwind-api-frontend' },
    ],
  },
];
