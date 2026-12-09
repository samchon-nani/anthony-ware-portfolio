export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The space windows live in: the viewport above the dock, with its origin at (0, 0). */
export interface Area {
  w: number;
  h: number;
}

/** Height of a window's title bar (px). Matches `.win-bar` in desktop.css. */
export const TITLEBAR_H = 46;
/** How much of the title bar must stay inside the area horizontally (px). */
export const MIN_VISIBLE_X = 120;

/**
 * Keep a window's title bar reachable.
 * - The window is never larger than the area.
 * - The top is never above the area, nor below (area bottom - title bar height).
 * - At least MIN_VISIBLE_X px (or the whole window width if narrower) of the bar stays inside horizontally.
 */
export function clampToArea(win: Rect, area: Area): Rect {
  const w = Math.min(win.w, area.w);
  const h = Math.min(win.h, area.h);
  const visible = Math.min(MIN_VISIBLE_X, w);
  const x = Math.min(Math.max(win.x, visible - w), area.w - visible);
  const y = Math.min(Math.max(win.y, 0), Math.max(0, area.h - TITLEBAR_H));
  return { x, y, w, h };
}

/** Space left between a freshly opened window and the edge of the area (px). */
export const FIT_GAP = 8;

/**
 * Make a newly opened window sit fully inside the area: shrink it if it is too big, then slide it back in.
 * Used once per window, when it first appears. After that only clampToArea applies.
 */
export function fitToArea(win: Rect, area: Area): Rect {
  const w = Math.min(win.w, area.w - FIT_GAP * 2);
  const h = Math.min(win.h, area.h - FIT_GAP);
  const x = Math.max(FIT_GAP, Math.min(win.x, area.w - w - FIT_GAP));
  const y = Math.max(FIT_GAP, Math.min(win.y, area.h - h));
  return { x, y, w, h };
}
