import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { splitLog } from '@/content/log';

const read = (f: string) => readFileSync(join(process.cwd(), 'content', f), 'utf8');

describe('splitLog', () => {
  it('splits on ## headings and drops the title and comments', () => {
    const out = splitLog('<!-- note -->\n# Title\n\nintro\n\n## One\n\na\n\n### Sub\n\n## Two\n\nb');
    expect(out.preamble).toBe('intro');
    expect(out.sections).toEqual({ One: 'a\n\n### Sub', Two: 'b' });
  });
});

describe('public process log', () => {
  const raw = read('process-log.md');
  it('starts with the exact draft marker', () => {
    expect(raw.split('\n')[0]).toBe("<!-- draft: awaiting Anthony's review -->");
  });
  it('has the sections the nav needs and decisions D1 to D16', () => {
    const { sections } = splitLog(raw);
    for (const name of ['Idea', 'Design', 'Build', 'Launch', 'All decisions']) expect(sections).toHaveProperty(name);
    for (let n = 1; n <= 16; n++) expect(sections['All decisions']).toContain(`**D${n}.**`);
  });
  it('holds no private details: other emails, phone numbers, local paths or file names', () => {
    for (const text of [raw, read('design-brief.md')]) {
      const emails = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? [];
      expect(emails.filter((e) => e !== 'ware.d.anthony@gmail.com')).toEqual([]);
      expect(text).not.toMatch(/\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/);
      expect(text).not.toMatch(/\/Users\/|docs\/|\.superpowers|Master\.docx|laid off|claude\.ai\/artifact/);
    }
  });
});
