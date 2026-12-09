import { projects } from "@/content/projects";
import type { Project } from "@/content/types";
import type { WindowId } from "./windowStore";
import type { IconKey } from "./icons";

export type TileKind = Project["tile"];

export interface Entry {
  id: WindowId;
  /** Short label used under desktop icons and on dock buttons. */
  label: string;
  /** Full name used in the Start menu and window titles. */
  title: string;
  icon: IconKey;
  tile: TileKind;
}

export const SITE_ENTRIES: Record<"about" | "how" | "contact", Entry> = {
  about: { id: "about", label: "About Me", title: "About Me", icon: "about", tile: "neutral" },
  how: { id: "how", label: "How I Built This", title: "How I Built This", icon: "docs", tile: "neutral" },
  contact: { id: "contact", label: "Contact", title: "Contact", icon: "contact", tile: "neutral" },
};

const PROJECT_ICON: Record<TileKind, IconKey> = {
  terminal: "terminal",
  board: "board",
  api: "api",
  neutral: "window",
};

function projectEntry(p: Project): Entry {
  return { id: `project:${p.slug}`, label: p.shortName, title: p.name, icon: PROJECT_ICON[p.tile], tile: p.tile };
}

export const projectEntries: Entry[] = projects.map(projectEntry);

/** Desktop icon order: About Me, featured projects, How I Built This, Contact. */
export const desktopEntries: Entry[] = [
  SITE_ENTRIES.about,
  ...projects.filter((p) => p.featured).map(projectEntry),
  SITE_ENTRIES.how,
  SITE_ENTRIES.contact,
];

const ALL: Entry[] = [...Object.values(SITE_ENTRIES), ...projectEntries];

export function entryFor(id: WindowId): Entry | undefined {
  return ALL.find((e) => e.id === id);
}
