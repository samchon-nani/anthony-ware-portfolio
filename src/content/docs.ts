import { readFileSync } from "node:fs";
import { join } from "node:path";

/** The two Markdown files the How I Built This window shows. Server only: read at build time, never in the browser. */
export function loadDocs() {
  const read = (file: string) => readFileSync(join(process.cwd(), "content", file), "utf8");
  return { processLog: read("process-log.md"), designBrief: read("design-brief.md") };
}
