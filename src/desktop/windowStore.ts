export type WindowId = 'about' | 'contact' | 'how' | `project:${string}`;

export interface WinState {
  id: WindowId;
  z: number;
  minimized: boolean;
  maximized: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DesktopState {
  windows: WinState[];
  focused: WindowId | null;
  startOpen: boolean;
}

export type Action =
  | { type: 'open' | 'close' | 'focus' | 'minimize' | 'toggleMaximize'; id: WindowId }
  | { type: 'move'; id: WindowId; x: number; y: number }
  | { type: 'resize'; id: WindowId; w: number; h: number }
  | { type: 'toggleStart' }
  | { type: 'closeStart' };

/** Default size of a newly opened window (px). Desktop fits it to the viewport when it appears. */
export const DEFAULT_WINDOW_W = 720;
export const DEFAULT_WINDOW_H = 520;
/** About Me and How I Built This hold a lot of reading, so they open bigger than the default. Desktop fits them to the screen. */
export const WIDE_WINDOW_W = 1000;
export const WIDE_WINDOW_H = 660;
/** Project windows open bigger, to give the live site room. Desktop fits them to the screen when they appear. */
export const PROJECT_WINDOW_W = 1100;
export const PROJECT_WINDOW_H = 780;
/** Position of the first window (clear of the 132px icon column) and the offset added per window already open (px). */
export const CASCADE_ORIGIN_X = 160;
export const CASCADE_ORIGIN_Y = 60;
export const CASCADE_STEP = 32;
/** After this many windows the cascade wraps back to the origin. */
export const CASCADE_WRAP = 8;

const topZ = (windows: WinState[]) => windows.reduce((m, w) => Math.max(m, w.z), 0);

/** The visible (not minimized) window with the highest z, or null. */
function nextFocus(windows: WinState[]): WindowId | null {
  const visible = windows.filter((w) => !w.minimized);
  if (visible.length === 0) return null;
  return visible.reduce((a, b) => (b.z > a.z ? b : a)).id;
}

function update(s: DesktopState, id: WindowId, patch: Partial<WinState>): DesktopState {
  if (!s.windows.some((w) => w.id === id)) return s;
  return { ...s, windows: s.windows.map((w) => (w.id === id ? { ...w, ...patch } : w)) };
}

function sizeFor(id: WindowId): { w: number; h: number } {
  if (id.startsWith('project:')) return { w: PROJECT_WINDOW_W, h: PROJECT_WINDOW_H };
  if (id === 'about' || id === 'how') return { w: WIDE_WINDOW_W, h: WIDE_WINDOW_H };
  return { w: DEFAULT_WINDOW_W, h: DEFAULT_WINDOW_H };
}

export function reducer(s: DesktopState, a: Action): DesktopState {
  switch (a.type) {
    case 'open': {
      const z = topZ(s.windows) + 1;
      if (s.windows.some((w) => w.id === a.id)) {
        return { ...update(s, a.id, { z, minimized: false }), focused: a.id, startOpen: false };
      }
      const slot = s.windows.length % CASCADE_WRAP;
      const win: WinState = {
        id: a.id,
        z,
        minimized: false,
        maximized: false,
        x: CASCADE_ORIGIN_X + slot * CASCADE_STEP,
        y: CASCADE_ORIGIN_Y + slot * CASCADE_STEP,
        ...sizeFor(a.id),
      };
      return { windows: [...s.windows, win], focused: a.id, startOpen: false };
    }
    case 'close': {
      if (!s.windows.some((w) => w.id === a.id)) return s;
      const windows = s.windows.filter((w) => w.id !== a.id);
      return { ...s, windows, focused: s.focused === a.id ? nextFocus(windows) : s.focused };
    }
    case 'focus': {
      if (!s.windows.some((w) => w.id === a.id)) return s;
      return { ...update(s, a.id, { z: topZ(s.windows) + 1 }), focused: a.id };
    }
    case 'minimize': {
      if (!s.windows.some((w) => w.id === a.id)) return s;
      const next = update(s, a.id, { minimized: true });
      return { ...next, focused: s.focused === a.id ? nextFocus(next.windows) : s.focused };
    }
    case 'toggleMaximize': {
      const w = s.windows.find((x) => x.id === a.id);
      return w ? update(s, a.id, { maximized: !w.maximized }) : s;
    }
    case 'move':
      return update(s, a.id, { x: a.x, y: a.y });
    case 'resize':
      return update(s, a.id, { w: a.w, h: a.h });
    case 'toggleStart':
      return { ...s, startOpen: !s.startOpen };
    case 'closeStart':
      return s.startOpen ? { ...s, startOpen: false } : s;
  }
}

export const initialState: DesktopState = {
  windows: [
    {
      id: 'about',
      z: 1,
      minimized: false,
      maximized: false,
      x: CASCADE_ORIGIN_X,
      y: CASCADE_ORIGIN_Y,
      ...sizeFor('about'),
    },
  ],
  focused: 'about',
  startOpen: false,
};
