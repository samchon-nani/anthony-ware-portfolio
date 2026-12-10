import type { ReactNode } from "react";

/**
 * Solid two-tone glyphs (icon option A, "Bold color"). Three layers, all coloured by the tile in desktop.css:
 * i-main is the white shape, i-second its lighter tint, i-cut the tile colour showing through.
 */
export type IconKey = "about" | "rocket" | "board" | "api" | "docs" | "contact" | "window";

const GLYPHS: Record<IconKey, ReactNode> = {
  about: (
    <>
      <circle className="i-second" cx="12" cy="7.5" r="4.5" />
      <path className="i-main" d="M3.5 21c0-4.7 3.8-7.5 8.5-7.5s8.5 2.8 8.5 7.5z" />
    </>
  ),
  rocket: (
    <>
      <path className="i-second" d="M7 11l-3.5 4v4L7 17zM17 11l3.5 4v4L17 17zM10 17.5h4L12 22z" />
      <path className="i-main" d="M12 2c3.5 2.6 5 6 5 9.5V16H7v-4.5C7 8 8.5 4.6 12 2z" />
      <circle className="i-cut" cx="12" cy="9.5" r="2" />
    </>
  ),
  board: (
    <>
      <rect className="i-main" x="3" y="4" width="5" height="16" rx="1.5" />
      <rect className="i-second" x="9.5" y="4" width="5" height="9" rx="1.5" />
      <rect className="i-main" x="16" y="4" width="5" height="13" rx="1.5" />
    </>
  ),
  api: (
    <>
      <rect className="i-main" x="3.5" y="3" width="17" height="5" rx="1.8" />
      <rect className="i-second" x="3.5" y="9.5" width="17" height="5" rx="1.8" />
      <rect className="i-main" x="3.5" y="16" width="17" height="5" rx="1.8" />
      <circle className="i-cut" cx="7" cy="5.5" r="1" />
      <circle className="i-cut" cx="7" cy="12" r="1" />
      <circle className="i-cut" cx="7" cy="18.5" r="1" />
    </>
  ),
  docs: (
    <>
      <path className="i-main" d="M5 2h9l5 5v15H5z" />
      <path className="i-cut" d="M14 2l5 5h-5z" />
      <path className="i-second" d="M14 2l5 5h-5z" />
      <path className="i-cut" d="M8 10.7h8v1.6H8zM8 14.2h8v1.6H8zM8 17.7h5v1.6H8z" />
    </>
  ),
  contact: (
    <>
      <path className="i-second" d="M4.5 5h15a2 2 0 0 1 2 2v1L12 14.5 2.5 8V7a2 2 0 0 1 2-2z" />
      <path className="i-main" d="M2.5 9.6v7.4a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2V9.6L12 16.1z" />
    </>
  ),
  /** Default for a project with the neutral tile (no art of its own yet). */
  window: (
    <>
      <path className="i-second" d="M5 4h14a2 2 0 0 1 2 2v2.5H3V6a2 2 0 0 1 2-2z" />
      <path className="i-main" d="M3 10h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </>
  ),
};

export function Icon({ name, size = 32 }: { name: IconKey; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {GLYPHS[name]}
    </svg>
  );
}
