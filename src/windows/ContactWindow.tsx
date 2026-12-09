"use client";

import { useEffect, useRef, useState } from "react";
import { contact } from "@/content/about";
import "./windows.css";
import "./pages.css";

type CopyState = "idle" | "copied" | "failed";

/** How long "Copied" stays on screen. */
const COPIED_MS = 2000;

/** Contact: email with a Copy button, then LinkedIn and GitHub. No phone number. */
export function ContactWindow() {
  const [copy, setCopy] = useState<CopyState>("idle");
  const emailRef = useRef<HTMLAnchorElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function onCopy() {
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopy("copied");
      timer.current = setTimeout(() => setCopy("idle"), COPIED_MS);
    } catch {
      // Clipboard refused (or missing): select the address so the visitor can copy it by hand.
      setCopy("failed");
      const el = emailRef.current;
      if (el) window.getSelection()?.selectAllChildren(el);
    }
  }

  return (
    <div className="page contact">
      <div>
        <h3 className="contact-title">{contact.heading}</h3>
        <p className="contact-intro">{contact.intro}</p>
      </div>
      <div className="contact-email">
        <svg className="contact-mail" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
        <a ref={emailRef} className="contact-address" href={`mailto:${contact.email}`}>
          {contact.email}
        </a>
        <button type="button" className="btn btn-primary" onClick={onCopy}>
          Copy
        </button>
      </div>
      <p className="contact-status" role="status" aria-live="polite">
        {copy === "copied" && "Copied"}
        {copy === "failed" && "Could not copy automatically. Copy it by hand: the address is selected, so press Ctrl or Cmd + C."}
      </p>
      <div className="contact-links">
        {[contact.linkedin, contact.github].map((l) => (
          <a key={l.label} className="contact-link" href={l.href} target="_blank" rel="noopener noreferrer">
            <span className="pw-label">{l.label}</span>
            <span className="contact-link-name">{l.display}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
