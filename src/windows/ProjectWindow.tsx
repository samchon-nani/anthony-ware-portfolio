"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "@/content/types";
import { EmbedFallback } from "./EmbedFallback";
import { InfoPanel } from "./InfoPanel";
import { Walkthrough } from "./Walkthrough";
import "./windows.css";

/** How long a live site has to fire `load` before the fallback takes its place (ms). */
export const EMBED_TIMEOUT_MS = 8000;
/** Viewports narrower than this start with the info panel collapsed (px). */
export const INFO_OPEN_MIN_WIDTH = 1366;

interface Props {
  project: Project;
  /** Under 768px: the info panel is a bottom sheet. */
  mobile: boolean;
  /** Opens the Contact window. `from` is the button that was pressed, so closing Contact can hand focus back to it. */
  onRequestAccess: (from?: HTMLElement) => void;
  /**
   * False until the client has settled (hydrated and chosen phone or desktop layout). The live frame is not
   * created before that, so the site is requested once, by the final layout, not by the server-rendered one.
   */
  settled?: boolean;
}

function startsOpen(mobile: boolean) {
  if (mobile || typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(`(min-width: ${INFO_OPEN_MIN_WIDTH}px)`).matches;
}

export function ProjectWindow({ project, mobile, onRequestAccess, settled = true }: Props) {
  // Starts closed on the server and on the first client render (so they match); the real value is set before paint.
  const [infoOpen, setInfoOpen] = useState(false);
  useLayoutEffect(() => {
    setInfoOpen(startsOpen(mobile));
    // Only the first render decides: later resizes never move the panel on their own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [loaded, setLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [offline, setOffline] = useState(false);
  const wasOffline = useRef(false);
  const panelId = useId();
  const mainRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  // Track the room the site has, so a too-short window can scale the frame instead of hiding its main action.
  useLayoutEffect(() => {
    const el = mainRef.current;
    if (!el || !project.frameMinHeight || typeof ResizeObserver === "undefined") return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [project.frameMinHeight]);

  const wantsFrame = project.mode === "live";

  // Offline: known when the window opens or when the browser says so. Coming back online tries the site again.
  // Limit: a site that refuses to be framed (X-Frame-Options, frame-ancestors) cannot be detected here. The browser
  // fires `load` for its own error page and a cross-origin frame cannot be inspected, so only a hang (timeout) or
  // being offline swaps in the fallback.
  useLayoutEffect(() => {
    if (!wantsFrame) return;
    const goOffline = () => {
      wasOffline.current = true;
      setOffline(true);
    };
    const goOnline = () => {
      if (!wasOffline.current) return;
      wasOffline.current = false;
      setOffline(false);
      setTimedOut(false);
      setLoaded(false);
    };
    if (navigator.onLine === false) goOffline();
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, [wantsFrame]);

  useEffect(() => {
    if (!wantsFrame || !settled || loaded || offline) return;
    const t = setTimeout(() => setTimedOut(true), EMBED_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [wantsFrame, settled, loaded, offline]);

  const minH = project.frameMinHeight;
  const scale = minH && box && box.h > 0 && box.h < minH ? box.h / minH : 1;
  const scaledStyle =
    scale < 1 && box
      ? { width: box.w / scale, height: minH, transform: `scale(${scale})`, transformOrigin: "0 0" }
      : undefined;

  let main;
  if (project.mode === "walkthrough") {
    main = <Walkthrough project={project} onRequestAccess={onRequestAccess} />;
  } else if (project.mode === "link") {
    main = <EmbedFallback project={project} reason="blocked" />;
  } else if (offline) {
    main = <EmbedFallback project={project} reason="offline" />;
  } else if (timedOut) {
    main = <EmbedFallback project={project} reason="timeout" />;
  } else if (!settled) {
    main = null;
  } else {
    main = (
      <iframe
        className="pw-frame"
        src={project.url}
        title={project.name}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        style={scaledStyle}
        onLoad={() => setLoaded(true)}
      />
    );
  }

  return (
    <div className={`pw${mobile ? " is-mobile" : ""}${infoOpen ? " is-info-open" : ""}`}>
      <div ref={mainRef} className={`pw-main${scaledStyle ? " is-scaled" : ""}`}>{main}</div>
      <div className="pw-aside">
        <button
          type="button"
          className="pw-toggle"
          aria-expanded={infoOpen}
          aria-controls={infoOpen ? panelId : undefined}
          onClick={() => setInfoOpen((o) => !o)}
        >
          Info
        </button>
        {infoOpen && (
          <div id={panelId} className="pw-panel-wrap">
            <InfoPanel project={project} onRequestAccess={onRequestAccess} />
          </div>
        )}
      </div>
    </div>
  );
}
