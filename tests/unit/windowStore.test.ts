import { describe, expect, it } from 'vitest';
import { reducer, initialState, type DesktopState } from '@/desktop/windowStore';

const topZ = (s: DesktopState) => Math.max(...s.windows.map((w) => w.z));
const get = (s: DesktopState, id: string) => s.windows.find((w) => w.id === id)!;

describe('windowStore', () => {
  it('starts with About Me open and focused, Start closed', () => {
    expect(initialState.windows.map((w) => w.id)).toEqual(['about']);
    expect(initialState.focused).toBe('about');
    expect(initialState.startOpen).toBe(false);
  });

  it('opens a new window, focused, with default geometry', () => {
    const s = reducer(initialState, { type: 'open', id: 'contact' });
    expect(s.windows).toHaveLength(2);
    expect(s.focused).toBe('contact');
    expect(get(s, 'contact').z).toBeGreaterThan(get(s, 'about').z);
    expect(get(s, 'contact').w).toBeGreaterThan(0);
  });

  it('cascades new windows so they do not stack exactly', () => {
    let s = reducer(initialState, { type: 'open', id: 'contact' });
    s = reducer(s, { type: 'open', id: 'how' });
    const pos = s.windows.map((w) => `${w.x},${w.y}`);
    expect(new Set(pos).size).toBe(3);
  });

  it('opening an open window focuses it without adding a second', () => {
    let s = reducer(initialState, { type: 'open', id: 'contact' });
    s = reducer(s, { type: 'open', id: 'about' });
    expect(s.windows).toHaveLength(2);
    expect(s.focused).toBe('about');
    expect(get(s, 'about').z).toBe(topZ(s));
  });

  it('focus gives the highest z', () => {
    let s = reducer(initialState, { type: 'open', id: 'contact' });
    s = reducer(s, { type: 'focus', id: 'about' });
    expect(s.focused).toBe('about');
    expect(get(s, 'about').z).toBeGreaterThan(get(s, 'contact').z);
  });

  it('closing the focused window focuses the next-highest', () => {
    let s = reducer(initialState, { type: 'open', id: 'contact' });
    s = reducer(s, { type: 'open', id: 'how' });
    s = reducer(s, { type: 'close', id: 'how' });
    expect(s.windows.map((w) => w.id)).not.toContain('how');
    expect(s.focused).toBe('contact');
    s = reducer(s, { type: 'close', id: 'contact' });
    s = reducer(s, { type: 'close', id: 'about' });
    expect(s.focused).toBeNull();
  });

  it('closing an unfocused window keeps focus', () => {
    let s = reducer(initialState, { type: 'open', id: 'contact' });
    s = reducer(s, { type: 'close', id: 'about' });
    expect(s.focused).toBe('contact');
  });

  it('minimize then open restores and focuses it', () => {
    let s = reducer(initialState, { type: 'open', id: 'contact' });
    s = reducer(s, { type: 'minimize', id: 'contact' });
    expect(get(s, 'contact').minimized).toBe(true);
    expect(s.focused).toBe('about');
    s = reducer(s, { type: 'open', id: 'contact' });
    expect(get(s, 'contact').minimized).toBe(false);
    expect(s.focused).toBe('contact');
    expect(s.windows).toHaveLength(2);
  });

  it('minimizing the only window leaves nothing focused', () => {
    const s = reducer(initialState, { type: 'minimize', id: 'about' });
    expect(s.focused).toBeNull();
  });

  it('toggleMaximize flips', () => {
    let s = reducer(initialState, { type: 'toggleMaximize', id: 'about' });
    expect(get(s, 'about').maximized).toBe(true);
    s = reducer(s, { type: 'toggleMaximize', id: 'about' });
    expect(get(s, 'about').maximized).toBe(false);
  });

  it('move and resize update geometry', () => {
    let s = reducer(initialState, { type: 'move', id: 'about', x: 50, y: 60 });
    s = reducer(s, { type: 'resize', id: 'about', w: 700, h: 500 });
    expect(get(s, 'about')).toMatchObject({ x: 50, y: 60, w: 700, h: 500 });
  });

  it('opening a window closes the Start menu; toggleStart and closeStart work', () => {
    let s = reducer(initialState, { type: 'toggleStart' });
    expect(s.startOpen).toBe(true);
    s = reducer(s, { type: 'open', id: 'contact' });
    expect(s.startOpen).toBe(false);
    s = reducer(s, { type: 'toggleStart' });
    s = reducer(s, { type: 'closeStart' });
    expect(s.startOpen).toBe(false);
  });

  it('supports project window ids', () => {
    const s = reducer(initialState, { type: 'open', id: 'project:space-trader' });
    expect(s.focused).toBe('project:space-trader');
  });

  it('ignores unknown ids without crashing', () => {
    for (const type of ['close', 'focus', 'minimize', 'toggleMaximize'] as const) {
      expect(reducer(initialState, { type, id: 'contact' })).toEqual(initialState);
    }
    expect(reducer(initialState, { type: 'move', id: 'contact', x: 1, y: 2 })).toEqual(initialState);
    expect(reducer(initialState, { type: 'resize', id: 'contact', w: 1, h: 2 })).toEqual(initialState);
  });

  it('does not mutate the input state', () => {
    const before = structuredClone(initialState);
    reducer(initialState, { type: 'open', id: 'contact' });
    reducer(initialState, { type: 'move', id: 'about', x: 9, y: 9 });
    reducer(initialState, { type: 'toggleMaximize', id: 'about' });
    reducer(initialState, { type: 'close', id: 'about' });
    expect(initialState).toEqual(before);
  });

  it('opens About Me and How I Built This wider than a plain window', () => {
    const how = reducer(initialState, { type: 'open', id: 'how' }).windows.find((w) => w.id === 'how')!;
    const contact = reducer(initialState, { type: 'open', id: 'contact' }).windows.find((w) => w.id === 'contact')!;
    expect(how.w).toBeGreaterThan(contact.w);
    expect(initialState.windows[0].w).toBe(how.w);
  });
});
