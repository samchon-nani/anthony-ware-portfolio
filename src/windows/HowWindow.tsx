"use client";

import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import Markdown, { type Components } from "react-markdown";
import { designLinks } from "@/content/about";
import { splitLog } from "@/content/log";
import "./windows.css";
import "./pages.css";

interface Props {
  /** Contents of content/process-log.md, read at build time. */
  processLog: string;
  /** Contents of content/design-brief.md, read at build time. */
  designBrief: string;
}

const SECTIONS = ["Idea", "Design", "Build", "Launch", "Design brief", "All decisions"] as const;
type Section = (typeof SECTIONS)[number];

/** Shift Markdown headings down so the window's own headings (page h1, window h2, section h3) stay in order. */
function shifted(by: number): Components {
  const make = (level: number) => {
    const Tag = `h${Math.min(6, level + by)}` as "h1";
    return function Heading({ node: _node, ...props }: ComponentProps<"h1"> & { node?: unknown }) {
      return <Tag {...props} />;
    };
  };
  return { h1: make(1), h2: make(2), h3: make(3), h4: make(4), h5: make(5), h6: make(6) };
}
const LOG_COMPONENTS: Components = {
  ...shifted(1),
  a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
};
const BRIEF_COMPONENTS: Components = { ...LOG_COMPONENTS, ...shifted(2) };

/** How I Built This: the public process log and design brief, with a section nav. */
export function HowWindow({ processLog, designBrief }: Props) {
  const [active, setActive] = useState<Section>("Idea");
  const paneRef = useRef<HTMLDivElement>(null);
  const log = useMemo(() => splitLog(processLog), [processLog]);

  // A new section starts at the top of the pane (jump, not smooth).
  useEffect(() => {
    if (paneRef.current) paneRef.current.scrollTop = 0;
  }, [active]);

  const body = active === "Design brief" ? designBrief : (log.sections[active] ?? "");

  return (
    <div className="how-wrap">
      <div className="how">
        <nav className="how-nav" aria-label="Sections">
          {SECTIONS.map((s, i) => (
            <span key={s} className="how-nav-item">
              {i === 4 && <span className="how-nav-rule" aria-hidden="true" />}
              <button
                type="button"
                className="how-nav-btn"
                aria-current={active === s ? "true" : undefined}
                onClick={() => setActive(s)}
              >
                {s}
              </button>
            </span>
          ))}
        </nav>
  
        <div className="how-pane" ref={paneRef}>
          <header className="how-head">
            <h3 className="how-title">From idea to live site, with AI as a partner</h3>
            <p className="how-lede">
              I ran this site like a client project: question-and-answer brainstorming, a written brief, a design system, a
              clickable prototype, then the build. Every question, answer and decision is recorded here.
            </p>
            <div className="pw-links">
              <a className="pw-link" href={designLinks.prototype} target="_blank" rel="noopener noreferrer">
                Prototype screens
              </a>
              <a className="pw-link" href={designLinks.designSystem} target="_blank" rel="noopener noreferrer">
                Design System
              </a>
            </div>
          </header>
  
          <article className="md" aria-label={active}>
            {active === "Idea" && <Markdown components={LOG_COMPONENTS}>{log.preamble}</Markdown>}
            {active !== "Design brief" && <h3 className="md-section">{active}</h3>}
            <Markdown components={active === "Design brief" ? BRIEF_COMPONENTS : LOG_COMPONENTS}>{body}</Markdown>
          </article>
        </div>
      </div>
    </div>
  );
}
