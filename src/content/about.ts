/** About Me and Contact copy. Word for word from the approved copy (docs/copy-draft.md). No phone number anywhere. */

export const aboutMe = {
  name: "Anthony Ware",
  role: "Full stack web developer who builds with AI",
  summary:
    "I build websites, web apps and mobile apps, mostly in TypeScript and React with Laravel on the back end. For over four years at Midwestern Interactive, I built and maintained client projects from start to finish, including a Next.js marketing site, a payments web app and a React Native app. For the last two years, I've built with the AI coding tools Claude Code and Cursor, and I review and test every change they make.",
  highlights: [
    "Cut the build time for a redesigned site section from about a week to a day, using Claude Code connected to Figma and GitHub.",
    "Added organization accounts to a payments web app (more than 500 in the system), plus Stripe subscriptions and a HubSpot integration.",
    "Fixed loading and offline problems in a mobile app used by thousands of students at events across the country.",
  ],
  skills: [
    { group: "Front end", items: "React, Next.js, TypeScript, Vue, Tailwind CSS" },
    { group: "Back end", items: "Laravel, PHP, MySQL, PostgreSQL, REST APIs" },
    { group: "Mobile", items: "React Native, Expo, App Store and Google Play releases" },
    { group: "Testing", items: "Jest, Playwright, PHPUnit, Storybook" },
    { group: "AI tools", items: "Claude Code (MCP servers, custom skills), Cursor" },
  ],
  availability: "Open to remote, hybrid or on-site work, and willing to relocate · Based in Carl Junction, MO",
} as const;

export const contact = {
  heading: "Let's talk.",
  intro: "The fastest way to reach me is email.",
  email: "ware.d.anthony@gmail.com",
  linkedin: { label: "LinkedIn", display: "linkedin.com/in/anthony-ware91", href: "https://www.linkedin.com/in/anthony-ware91" },
  github: { label: "GitHub", display: "github.com/samchon-nani", href: "https://github.com/samchon-nani" },
} as const;

/**
 * Links to the design work shown in "How I Built This".
 * They point at the copies in this public repo, because the Claude originals need the owner's sign-in.
 */
export const designLinks = {
  prototype: "https://github.com/samchon-nani/anthony-ware-portfolio/tree/main/design/prototype",
  designSystem: "https://github.com/samchon-nani/anthony-ware-portfolio/tree/main/design/system",
} as const;
