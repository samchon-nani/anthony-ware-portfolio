import { describe, expect, it } from 'vitest';
import { projects } from '@/content/projects';

describe('projects', () => {
  it('has three entries with unique slugs', () => {
    expect(projects).toHaveLength(3);
    expect(projects.map((p) => p.slug)).toEqual(['space-trader', 'card-log', 'northwind']);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(3);
  });

  it('uses walkthrough for Card Log and live for the others', () => {
    const mode = (slug: string) => projects.find((p) => p.slug === slug)?.mode;
    expect(mode('card-log')).toBe('walkthrough');
    expect(mode('space-trader')).toBe('live');
    expect(mode('northwind')).toBe('live');
  });

  it('points Space Trader at its terminal page', () => {
    expect(projects.find((p) => p.slug === 'space-trader')?.url).toBe(
      'https://space-trader-eight.vercel.app/terminal',
    );
  });

  it('keeps every shortName at 30 characters or fewer', () => {
    for (const p of projects) expect(p.shortName.length).toBeLessThanOrEqual(30);
  });

  it('maps tiles and featured flags', () => {
    expect(projects.map((p) => p.tile)).toEqual(['terminal', 'board', 'api']);
    expect(projects.every((p) => p.featured)).toBe(true);
  });
});
