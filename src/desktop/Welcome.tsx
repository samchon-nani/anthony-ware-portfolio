"use client";

import { useEffect, useRef } from "react";
import "../windows/windows.css";

export const WELCOMED_KEY = "awd-welcomed";
export const WELCOME_MS = 1500;

/**
 * Client-only check: should the welcome card be skipped? Mirrors the inline script in the root layout,
 * which hides the card before hydration for the same cases.
 */
export function shouldSkipWelcome(): boolean {
  try {
    if (window.sessionStorage.getItem(WELCOMED_KEY)) return true;
  } catch {
    // Storage blocked: treat as a first visit.
  }
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.location.pathname.startsWith("/projects/")
  );
}

export function rememberWelcomed() {
  try {
    window.sessionStorage.setItem(WELCOMED_KEY, "1");
  } catch {
    // Storage blocked: the card may show again on reload. That is harmless.
  }
}

interface Props {
  /** False until the client has decided the card is really wanted; timers and keys only run when true. */
  armed: boolean;
  onDone: () => void;
}

/** The "log in" moment: a glass card over the wallpaper. Leaves on Enter, a click, any key or after 1.5 s. */
export function Welcome({ armed, onDone }: Props) {
  const enterRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!armed) return;
    enterRef.current?.focus();
    const timer = window.setTimeout(onDone, WELCOME_MS);
    const onKey = (e: KeyboardEvent) => {
      // Enter would otherwise also "press" whatever takes focus next (on a phone, the profile card).
      if (e.key === "Enter") e.preventDefault();
      onDone();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [armed, onDone]);

  return (
    <div
      className="welcome wallpaper"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome"
      onClick={onDone}
    >
      <div className="wp-sun" aria-hidden="true" />
      <div className="wp-hill" aria-hidden="true" />
      <div className="welcome-scrim" aria-hidden="true" />
      <div className="welcome-card">
        <div className="welcome-avatar" aria-hidden="true">
          AW
        </div>
        <h2 className="welcome-name">Anthony Ware</h2>
        <p className="welcome-role">Full stack web developer</p>
        <button ref={enterRef} type="button" className="btn btn-primary welcome-enter">
          Enter
        </button>
      </div>
    </div>
  );
}
