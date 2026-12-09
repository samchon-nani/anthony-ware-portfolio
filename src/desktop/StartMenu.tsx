"use client";

import { useEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import { projectEntries, SITE_ENTRIES, type Entry } from "./entries";
import { Icon } from "./icons";
import type { WindowId } from "./windowStore";

interface Props {
  startRef: RefObject<HTMLButtonElement | null>;
  onOpen: (id: WindowId) => void;
  onClose: () => void;
}

function Row({ entry, onOpen }: { entry: Entry; onOpen: (id: WindowId) => void }) {
  return (
    <button
      type="button"
      role="menuitem"
      className="start-row"
      title={entry.title}
      tabIndex={-1}
      onClick={() => onOpen(entry.id)}
    >
      <span className={`mini tile-${entry.tile}`}>
        <Icon name={entry.icon} size={16} />
      </span>
      <span className="name">{entry.title}</span>
    </button>
  );
}

export function StartMenu({ startRef, onOpen, onClose }: Props) {
  const menuRef = useRef<HTMLDivElement>(null);

  const rows = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);

  // Focus the first row on open.
  useEffect(() => {
    rows()[0]?.focus();
  }, []);

  // Close on Escape (returning focus to Start) and on an outside click.
  useEffect(() => {
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        startRef.current?.focus();
      }
    }
    function onPointer(e: PointerEvent) {
      const t = e.target as Node;
      if (menuRef.current?.contains(t) || startRef.current?.contains(t)) return;
      onClose();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [onClose, startRef]);

  function onMenuKey(e: KeyboardEvent<HTMLDivElement>) {
    // Tab leaves the menu: close it and put focus back on Start (the rows are not in the page's tab order).
    if (e.key === "Tab") {
      e.preventDefault();
      onClose();
      startRef.current?.focus();
      return;
    }
    const items = rows();
    const i = items.indexOf(document.activeElement as HTMLElement);
    let next = -1;
    if (e.key === "ArrowDown") next = (i + 1) % items.length;
    else if (e.key === "ArrowUp") next = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next >= 0) {
      e.preventDefault();
      items[next].focus();
    }
  }

  return (
    <div
      ref={menuRef}
      id="start-menu"
      className="start"
      role="menu"
      aria-label="Start menu"
      onKeyDown={onMenuKey}
      onBlur={(e) => {
        // Focus moved somewhere else on the page (not into the menu, not to the Start button, which toggles it).
        const to = e.relatedTarget as Node | null;
        if (to && !menuRef.current?.contains(to) && !startRef.current?.contains(to)) onClose();
      }}
    >
      <p className="start-label" aria-hidden="true">
        Projects
      </p>
      <div className="start-scroll">
        {projectEntries.map((e) => (
          <Row key={e.id} entry={e} onOpen={onOpen} />
        ))}
      </div>
      <div className="start-sep" role="separator" />
      <Row entry={SITE_ENTRIES.about} onOpen={onOpen} />
      <Row entry={SITE_ENTRIES.how} onOpen={onOpen} />
      <Row entry={SITE_ENTRIES.contact} onOpen={onOpen} />
    </div>
  );
}
