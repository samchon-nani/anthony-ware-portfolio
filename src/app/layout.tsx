import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

/** Vercel gives the production host without a protocol; locally it is plain http. */
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

// Description is the first sentence of the approved About Me copy (docs/copy-draft.md).
const description =
  "I build websites, web apps and mobile apps, mostly in TypeScript and React with Laravel on the back end.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Anthony Ware",
  description,
  openGraph: { title: "Anthony Ware", description, type: "website", siteName: "Anthony Ware" },
  twitter: { card: "summary_large_image" },
};

/** Same rules as shouldSkipWelcome() in src/desktop/Welcome.tsx. */
const SKIP_WELCOME_SCRIPT = `try{var s=false;try{s=!!sessionStorage.getItem("awd-welcomed")}catch(e){}if(s||matchMedia("(prefers-reduced-motion: reduce)").matches||location.pathname.indexOf("/projects/")===0)document.documentElement.setAttribute("data-welcome","skip")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={manrope.variable} suppressHydrationWarning>
      <head>
        {/* Runs before first paint: marks the page so the welcome card never flashes for returning visitors. */}
        <script dangerouslySetInnerHTML={{ __html: SKIP_WELCOME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
