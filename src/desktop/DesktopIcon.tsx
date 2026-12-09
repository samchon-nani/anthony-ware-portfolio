"use client";

import type { MouseEvent } from "react";
import type { Entry } from "./entries";
import { Icon } from "./icons";

interface Props {
  entry: Entry;
  selected: boolean;
  onSelect: () => void;
  onOpen: (el: HTMLElement) => void;
}

/**
 * Mouse: one click selects, double click opens.
 * Keyboard: Enter/Space fires a click with detail 0, which opens.
 * Touch (pointer: coarse): a single tap opens.
 */
export function DesktopIcon({ entry, selected, onSelect, onOpen }: Props) {
  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse || e.detail === 0) onOpen(e.currentTarget);
    else onSelect();
  }

  return (
    <button
      type="button"
      data-window-id={entry.id}
      className={`d-icon${selected ? " is-selected" : ""}`}
      onClick={handleClick}
      onDoubleClick={(e) => onOpen(e.currentTarget)}
    >
      <span className={`tile tile-${entry.tile}`}>
        <Icon name={entry.icon} />
      </span>
      <span className="d-icon-label">{entry.label}</span>
    </button>
  );
}
