import type { Project } from "@/content/types";

interface Props {
  project: Project;
  onRequestAccess: (from?: HTMLElement) => void;
}

/** The info panel body. Copy comes straight from the project record. */
export function InfoPanel({ project, onRequestAccess }: Props) {
  const sections: [string, string | undefined][] = [
    ["What it is", project.what],
    ["Why I built it", project.why],
    ["What it shows", project.shows],
    ["Try it", project.tryIt],
    ["Heads up", project.headsUp],
  ];
  return (
    <aside className="pw-panel" aria-label="Project info">
      <h3>{project.name}</h3>
      {sections.map(([label, text]) =>
        text ? (
          <div key={label}>
            <p className="pw-label">{label}</p>
            {text}
          </div>
        ) : null,
      )}
      <ul className="chips" aria-label="Built with">
        {project.stack.map((s) => (
          <li key={s} className="chip">
            {s}
          </li>
        ))}
      </ul>
      <div className="pw-links">
        {project.links.map((l) =>
          l.href.startsWith("mailto:") ? (
            // Internal: opens the Contact window. The mailto stays in the data as the no-JS fallback.
            <button key={l.label} type="button" className="pw-link" onClick={(e) => onRequestAccess(e.currentTarget)}>
              {l.label}
            </button>
          ) : (
            <a key={l.label} className="pw-link" href={l.href} target="_blank" rel="noopener noreferrer">
              {l.href === project.url ? "Open in new tab" : l.label}
            </a>
          ),
        )}
      </div>
    </aside>
  );
}
