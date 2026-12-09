export type ProjectMode = 'live' | 'walkthrough' | 'link';

export interface Project {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  featured: boolean;
  mode: ProjectMode;
  url: string;
  tile: 'terminal' | 'board' | 'api' | 'neutral';
  stack: string[];
  what: string;
  why: string;
  shows: string;
  tryIt?: string;
  headsUp?: string;
  links: { label: string; href: string }[];
  /** Height (px) the live site needs to show its main action without scrolling. The frame is scaled down to fit when the window is shorter. */
  frameMinHeight?: number;
  screenshots?: { src: string; caption: string }[];
}
