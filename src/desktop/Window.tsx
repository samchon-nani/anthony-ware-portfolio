"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { Rnd } from "react-rnd";
import { clampToArea, type Area } from "./clamp";
import type { Action, WinState } from "./windowStore";

export const MIN_WINDOW_W = 320;
export const MIN_WINDOW_H = 200;

/** Frames swallow pointer events, so turn them off while any window is dragged or resized. */
const DRAGGING_CLASS = "is-window-dragging";
const startDragging = () => document.body.classList.add(DRAGGING_CLASS);
const stopDragging = () => document.body.classList.remove(DRAGGING_CLASS);

interface Props {
  win: WinState;
  title: string;
  /** Called by the Close dot, the back button and Escape. */
  onClose: () => void;
  /** Called by the Minimize dot. */
  onMinimize: () => void;
  dispatch: (a: Action) => void;
  /** True for the window on top. */
  focused: boolean;
  /** 0 or more; each increase asks the window to take keyboard focus. */
  focusRequest: number;
  /** Stacking position among visible windows (0 = bottom). Kept small so windows stay under the dock. */
  rank: number;
  /** The viewport above the dock, or null before it is measured. */
  area: Area | null;
  /** Under 768px: full screen, back bar, no drag or resize. */
  mobile: boolean;
  /** Drop the body padding (for an iframe that fills the window). */
  bleed?: boolean;
  children?: ReactNode;
}

export function Window({
  win,
  title,
  onClose,
  onMinimize,
  dispatch,
  focused,
  focusRequest,
  rank,
  area,
  mobile,
  bleed = false,
  children,
}: Props) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);

  // Move keyboard focus into the window when it is opened (also on mount).
  useEffect(() => {
    if (focusRequest > 0) ref.current?.focus();
  }, [focusRequest]);

  const zIndex = focused
    ? "var(--z-window-focused)"
    : `min(calc(var(--z-window) + ${rank}), calc(var(--z-window-focused) - 1))`;

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    }
  }

  const cls = `win${focused ? "" : " is-idle"}${win.maximized && !mobile ? " is-maximized" : ""}`;
  const dialog = (
    <div
      ref={ref}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={cls}
      onKeyDown={onKeyDown}
      onPointerDownCapture={() => {
        if (!focused) dispatch({ type: "focus", id: win.id });
      }}
    >
      {mobile ? (
        <div className="win-bar win-bar-mobile">
          <button type="button" className="win-back" aria-label="Back to desktop" onClick={onClose}>
            <span aria-hidden="true">&#8592;</span>
          </button>
          <h2 id={titleId} className="window-title win-title">
            {title}
          </h2>
        </div>
      ) : (
        <div className="win-bar">
          <div className="win-dots">
            <button type="button" className="win-dot dot-close" aria-label="Close" onClick={onClose} />
            <button
              type="button"
              className="win-dot dot-min"
              aria-label="Minimize"
              onClick={onMinimize}
            />
            <button
              type="button"
              className="win-dot dot-max"
              aria-label="Maximize"
              aria-pressed={win.maximized}
              onClick={() => dispatch({ type: "toggleMaximize", id: win.id })}
            />
          </div>
          <h2 id={titleId} className="window-title win-title">
            {title}
          </h2>
        </div>
      )}
      <div className={`win-body${bleed ? " is-bleed" : ""}`}>{children}</div>
    </div>
  );

  if (mobile) {
    return (
      <div className="win-mobile" style={{ zIndex }}>
        {dialog}
      </div>
    );
  }

  const maxed = win.maximized;
  const fill = maxed && area;
  return (
    <Rnd
      position={fill ? { x: 0, y: 0 } : { x: win.x, y: win.y }}
      size={fill ? { width: area.w, height: area.h } : { width: win.w, height: win.h }}
      minWidth={MIN_WINDOW_W}
      minHeight={MIN_WINDOW_H}
      dragHandleClassName="win-bar"
      cancel=".win-dot"
      disableDragging={maxed}
      enableResizing={!maxed}
      style={{ zIndex }}
      onDragStart={startDragging}
      onResizeStart={startDragging}
      onDragStop={(_e, d) => {
        stopDragging();
        const next = area ? clampToArea({ x: d.x, y: d.y, w: win.w, h: win.h }, area) : { x: d.x, y: d.y };
        dispatch({ type: "move", id: win.id, x: next.x, y: next.y });
      }}
      onResizeStop={(_e, _dir, el, _delta, pos) => {
        stopDragging();
        const rect = { x: pos.x, y: pos.y, w: el.offsetWidth, h: el.offsetHeight };
        const next = area ? clampToArea(rect, area) : rect;
        dispatch({ type: "move", id: win.id, x: next.x, y: next.y });
        dispatch({ type: "resize", id: win.id, w: next.w, h: next.h });
      }}
    >
      {dialog}
    </Rnd>
  );
}
