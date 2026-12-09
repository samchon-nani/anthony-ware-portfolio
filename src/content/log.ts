/** Splits the public process log into the pieces the "How I Built This" window shows. Pure, so it is unit tested. */

export interface ProcessLog {
  /** Everything before the first "## " heading, without the "# " title line. */
  preamble: string;
  /** "## Heading" sections keyed by heading text, body without the heading line. */
  sections: Record<string, string>;
}

/** Drops HTML comments (such as the draft marker on the first line), so they never reach the page. */
export function stripComments(md: string): string {
  return md.replace(/<!--[\s\S]*?-->\s*/g, "");
}

export function splitLog(raw: string): ProcessLog {
  const preamble: string[] = [];
  const bodies = new Map<string, string[]>();
  let current = preamble;
  for (const line of stripComments(raw).split("\n")) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      current = [];
      bodies.set(heading[1], current);
    } else if (!/^#\s/.test(line)) {
      current.push(line);
    }
  }
  return {
    preamble: preamble.join("\n").trim(),
    sections: Object.fromEntries([...bodies].map(([name, lines]) => [name, lines.join("\n").trim()])),
  };
}
