"use client";

import { useEffect, useState, type Ref } from "react";
import { entryFor } from "./entries";
import type { Action, DesktopState } from "./windowStore";

interface Props {
  state: DesktopState;
  dispatch: (a: Action) => void;
  startRef: Ref<HTMLButtonElement>;
}

function formatTime(d: Date) {
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** Rendered only after mount so server and client markup match. A plain <time>: it is not a countdown timer. */
function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, 15_000);
    return () => clearInterval(t);
  }, []);
  return (
    <time className="dock-clock" dateTime={now ? now.toISOString() : undefined}>
      {now ? formatTime(now) : ""}
    </time>
  );
}

export function Dock({ state, dispatch, startRef }: Props) {
  return (
    <nav className="dock" aria-label="Taskbar">
      <button
        ref={startRef}
        type="button"
        className="dock-btn dock-start"
        aria-haspopup="menu"
        aria-expanded={state.startOpen}
        aria-controls={state.startOpen ? "start-menu" : undefined}
        onClick={() => dispatch({ type: "toggleStart" })}
      >
        Start
      </button>
      {state.windows.map((w) => {
        const entry = entryFor(w.id);
        const active = state.focused === w.id && !w.minimized;
        return (
          <button
            key={w.id}
            type="button"
            data-dock-id={w.id}
            className={`dock-btn${active ? " is-active" : ""}`}
            aria-pressed={active}
            onClick={() => {
              // Minimized: restore (`open`, since `focus` does not un-minimize).
              // Focused: minimize. Otherwise: bring to front.
              if (w.minimized) dispatch({ type: "open", id: w.id });
              else if (active) dispatch({ type: "minimize", id: w.id });
              else dispatch({ type: "focus", id: w.id });
            }}
          >
            {entry?.label ?? w.id}
          </button>
        );
      })}
      <Clock />
    </nav>
  );
}
