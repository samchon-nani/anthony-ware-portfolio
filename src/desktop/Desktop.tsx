"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import "./desktop.css";
import { clampToArea, fitToArea, type Area } from "./clamp";
import { DesktopIcon } from "./DesktopIcon";
import { Dock } from "./Dock";
import { desktopEntries, entryFor } from "./entries";
import { StartMenu } from "./StartMenu";
import { rememberWelcomed, shouldSkipWelcome, Welcome } from "./Welcome";
import { Window } from "./Window";
import { aboutMe } from "@/content/about";
import { projects } from "@/content/projects";
import { AboutWindow } from "@/windows/AboutWindow";
import { ContactWindow } from "@/windows/ContactWindow";
import { HowWindow } from "@/windows/HowWindow";
import { ProjectWindow } from "@/windows/ProjectWindow";
import {
  initialState,
  reducer,
  type Action,
  type WindowId,
} from "./windowStore";

const PHONE_QUERY = "(max-width: 767px)";

function subscribePhone(cb: () => void) {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** True under 768px. Server and first client render say false, then it updates. */
function useIsPhone() {
  return useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}

interface DesktopProps {
  /** Public process log and design brief (Markdown), read at build time by the page. */
  processLog: string;
  designBrief: string;
  /** Slug of a project to open and focus at start (deep link). About Me stays open behind it. */
  initialProject?: string;
}

/** The URL that matches the focused window: a project's own page, else the home page. */
function pathFor(focused: WindowId | null): string {
  return focused?.startsWith("project:") ? `/projects/${focused.slice("project:".length)}` : "/";
}

export function Desktop({ processLog, designBrief, initialProject }: DesktopProps) {
  const startId: WindowId | null =
    initialProject && projects.some((p) => p.slug === initialProject) ? `project:${initialProject}` : null;
  const [state, rawDispatch] = useReducer(reducer, startId, (id) =>
    id ? reducer(initialState, { type: "open", id }) : initialState,
  );
  const [selected, setSelected] = useState<WindowId | null>(null);
  const [focusReq, setFocusReq] = useState<{ id: WindowId | null; n: number }>({
    id: startId,
    n: startId ? 1 : 0,
  });
  const [area, setArea] = useState<Area | null>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const afterClose = useRef<WindowId | null>(null);
  /** The icon or card that opened each window, so closing it can hand focus back there. */
  const openers = useRef(new Map<WindowId, HTMLElement>());
  /** A window whose own dot just minimized it: focus then goes to the next window or its dock button. */
  const afterMinimize = useRef<WindowId | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const phone = useIsPhone();
  const profileRef = useRef<HTMLButtonElement>(null);

  // On a phone the visitor lands on the home screen (profile card and icon grid), not inside About Me.
  // Until this has run, phone CSS hides the windows, so the desktop-style About window never flashes.
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    if (!startId && window.matchMedia(PHONE_QUERY).matches) rawDispatch({ type: "close", id: "about" });
    setReady(true);
  }, [startId]);

  // "pending" renders the card like "show" (so server and first client render match); a layout effect,
  // before the first paint, settles it. Storage and media queries only exist on the client.
  // A deep link starts "done": the visitor came for a project, so there is no card and the desktop is never inert.
  const [welcome, setWelcome] = useState<"pending" | "show" | "done">(
    startId ? "done" : "pending",
  );
  useLayoutEffect(() => {
    if (startId) return;
    setWelcome(shouldSkipWelcome() ? "done" : "show");
  }, [startId]);
  const dismissWelcome = useCallback(() => {
    rememberWelcomed();
    setWelcome("done");
    setFocusReq((r) => ({ id: "about", n: r.n + 1 }));
  }, []);

  // Opening a window (icon, Start menu or dock) also asks it to take keyboard focus.
  const dispatch = useCallback((a: Action) => {
    if (a.type === "open") setFocusReq((r) => ({ id: a.id, n: r.n + 1 }));
    rawDispatch(a);
  }, []);
  const open = useCallback(
    (id: WindowId, from?: HTMLElement) => {
      if (from) openers.current.set(id, from);
      else openers.current.delete(id);
      dispatch({ type: "open", id });
    },
    [dispatch],
  );
  const minimize = useCallback(
    (id: WindowId) => {
      // Only when focus is inside the window: from the dock, focus is already on the dock button.
      const active = document.activeElement;
      if (active?.closest(`[data-win-id="${id}"]`)) afterMinimize.current = id;
      dispatch({ type: "minimize", id });
    },
    [dispatch],
  );
  const closeStart = useCallback(
    () => dispatch({ type: "closeStart" }),
    [dispatch],
  );
  const close = useCallback(
    (id: WindowId) => {
      afterClose.current = id;
      dispatch({ type: "close", id });
    },
    [dispatch],
  );

  // After the welcome card on a phone there is no About Me window to focus: focus the profile card instead.
  useEffect(() => {
    if (!phone || focusReq.id !== "about" || stateRef.current.windows.some((w) => w.id === "about")) return;
    profileRef.current?.focus();
  }, [phone, focusReq]);

  // After a window closes, focus its desktop icon, or the Start button when it has none.
  useEffect(() => {
    const id = afterClose.current;
    if (!id || state.windows.some((w) => w.id === id)) return;
    afterClose.current = null;
    const opener = openers.current.get(id);
    openers.current.delete(id);
    // The opener may sit inside another window; it only gets focus back if that window is the one on top now.
    const openerWin = opener?.closest<HTMLElement>("[data-win-id]")?.dataset.winId;
    const openerUsable = !!opener?.isConnected && (openerWin ? openerWin === state.focused : !phone || !state.focused);
    if (!openerUsable && phone && state.focused) {
      // Full-screen windows cover the home screen: focus the window that is now on top, not an icon behind it.
      const top = state.focused;
      setFocusReq((r) => ({ id: top, n: r.n + 1 }));
      return;
    }
    const icon = Array.from(
      desktopRef.current?.querySelectorAll<HTMLElement>("[data-window-id]") ??
        [],
    ).find((el) => el.dataset.windowId === id);
    (openerUsable ? opener : (icon ?? startRef.current))?.focus();
  }, [state.windows, state.focused, phone]);

  // After a window's own Minimize dot: focus the window now on top, or that window's dock button when none is left.
  useEffect(() => {
    const id = afterMinimize.current;
    if (!id || !state.windows.some((w) => w.id === id && w.minimized)) return;
    afterMinimize.current = null;
    if (state.focused) setFocusReq((r) => ({ id: state.focused, n: r.n + 1 }));
    else
      desktopRef.current
        ?.querySelector<HTMLElement>(`[data-dock-id="${id}"]`)
        ?.focus();
  }, [state.windows, state.focused]);

  // Measure the area windows live in: the desktop above the dock.
  useLayoutEffect(() => {
    const el = desktopRef.current;
    if (!el) return;
    const measure = () => {
      const dock = el.querySelector<HTMLElement>(".dock");
      const rect = el.getBoundingClientRect();
      const top = dock
        ? dock.getBoundingClientRect().top - rect.top
        : rect.height;
      setArea((prev) =>
        prev && prev.w === el.clientWidth && prev.h === top
          ? prev
          : { w: el.clientWidth, h: top },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    // The dock's height changes once the clock text appears.
    const dockEl = el.querySelector<HTMLElement>(".dock");
    if (dockEl) ro.observe(dockEl);
    return () => ro.disconnect();
  }, []);

  // When the area changes (viewport resize), pull any window that no longer fits back in.
  useEffect(() => {
    if (!area || phone) return;
    for (const w of stateRef.current.windows) {
      const next = clampToArea(w, area);
      if (next.x !== w.x || next.y !== w.y)
        rawDispatch({ type: "move", id: w.id, x: next.x, y: next.y });
      if (next.w !== w.w || next.h !== w.h)
        rawDispatch({ type: "resize", id: w.id, w: next.w, h: next.h });
    }
  }, [area, phone]);

  // Keep the address bar in step with the focused window. replaceState only: no navigation, no remount, no history entries.
  // Skipped on first render so a 404 page keeps its own URL.
  const urlSynced = useRef(false);
  useEffect(() => {
    if (!urlSynced.current) {
      urlSynced.current = true;
      return;
    }
    const next = pathFor(state.focused);
    if (window.location.pathname !== next) window.history.replaceState(null, "", next);
  }, [state.focused]);

  const projectFor = (id: WindowId) =>
    projects.find((p) => `project:${p.slug}` === id);

  // A window that has just opened is fitted to the screen once (shrunk and slid in if it is too big).
  const fitted = useRef(new Set<WindowId>());
  useEffect(() => {
    if (!area || phone) return;
    // Forget windows that were closed, so reopening one fits it again.
    for (const id of fitted.current)
      if (!state.windows.some((w) => w.id === id)) fitted.current.delete(id);
    for (const w of state.windows) {
      if (fitted.current.has(w.id)) continue;
      fitted.current.add(w.id);
      const next = fitToArea(w, area);
      if (next.x !== w.x || next.y !== w.y)
        rawDispatch({ type: "move", id: w.id, x: next.x, y: next.y });
      if (next.w !== w.w || next.h !== w.h)
        rawDispatch({ type: "resize", id: w.id, w: next.w, h: next.h });
    }
  }, [area, phone, state.windows]);

  // True once the client has chosen its layout. Compared with the media query itself so no render in between
  // (hydrated as desktop, not yet phone) can create a live frame that the next render would remount.
  const settled = ready && phone === window.matchMedia(PHONE_QUERY).matches;

  const visible = [...state.windows]
    .filter((w) => !w.minimized)
    .sort((a, b) => a.z - b.z);

  return (
    <>
      <div
        ref={desktopRef}
        className="awd wallpaper desktop"
        data-ready={ready ? "" : undefined}
        inert={welcome !== "done"}
        onPointerDown={() => setSelected(null)}
      >
        <div className="wp-sun" aria-hidden="true" />
        <div className="wp-hill" aria-hidden="true" />

        <div className="home-stack" inert={phone && visible.length > 0}>
          {/* Phone only (hidden from 768px up): the name and role from About Me, as a button that opens it. */}
          <button ref={profileRef} type="button" className="profile-card" onClick={(e) => open("about", e.currentTarget)}>
            <span className="profile-avatar" aria-hidden="true">
              AW
            </span>
            <span className="profile-text">
              <span className="profile-name">{aboutMe.name}</span>
              <span className="profile-role">{aboutMe.role}</span>
            </span>
          </button>
          <nav className="desktop-icons" aria-label="Desktop">
            {desktopEntries.map((entry) => (
              <DesktopIcon
                key={entry.id}
                entry={entry}
                selected={selected === entry.id}
                onSelect={() => setSelected(entry.id)}
                onOpen={(el) => open(entry.id, el)}
              />
            ))}
          </nav>
        </div>

        {/* Stable DOM order (state order) so iframes never reload when windows are raised. Minimized windows stay
          mounted inside a hidden wrapper (display: none), so a live frame keeps its state. */}
        {state.windows.map((w) => {
          const project = projectFor(w.id);
          return (
            <div
              key={w.id}
              hidden={w.minimized}
              className="win-slot"
              data-win-id={w.id}
              style={{ display: w.minimized ? "none" : "contents" }}
              // On a phone every window is full screen: only the top one may be reached.
              inert={phone && !w.minimized && state.focused !== w.id}
            >
              <Window
                win={w}
                title={entryFor(w.id)?.title ?? w.id}
                onClose={() => close(w.id)}
                onMinimize={() => minimize(w.id)}
                dispatch={dispatch}
                focused={state.focused === w.id}
                focusRequest={focusReq.id === w.id ? focusReq.n : 0}
                rank={visible.findIndex((v) => v.id === w.id)}
                area={area}
                mobile={phone}
                bleed={!!project || w.id === "how"}
              >
                {w.id === "about" && (
                  <AboutWindow onContact={(el) => open("contact", el)} />
                )}
                {w.id === "contact" && <ContactWindow />}
                {w.id === "how" && (
                  <HowWindow
                    processLog={processLog}
                    designBrief={designBrief}
                  />
                )}
                {project && (
                  <ProjectWindow
                    project={project}
                    mobile={phone}
                    onRequestAccess={(el) => open("contact", el)}
                    settled={settled}
                  />
                )}
              </Window>
            </div>
          );
        })}

        <div className="dock-wrap">
          {state.startOpen && (
            <StartMenu startRef={startRef} onOpen={(id) => open(id)} onClose={closeStart} />
          )}
          <Dock state={state} dispatch={dispatch} startRef={startRef} />
        </div>
      </div>
      {welcome !== "done" && (
        <div className="awd">
          <Welcome armed={welcome === "show"} onDone={dismissWelcome} />
        </div>
      )}
    </>
  );
}
