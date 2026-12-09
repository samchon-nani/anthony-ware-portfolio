import { aboutMe, contact } from "@/content/about";
import "./windows.css";
import "./pages.css";

interface Props {
  /** Opens the Contact window. */
  onContact: (from?: HTMLElement) => void;
}

/** About Me. Copy comes straight from src/content/about.ts (the approved copy). */
export function AboutWindow({ onContact }: Props) {
  return (
    <div className="page about">
      <header className="about-head">
        <div className="about-avatar" aria-hidden="true">
          AW
        </div>
        <div>
          <h3 className="about-name">{aboutMe.name}</h3>
          <p className="about-role">{aboutMe.role}</p>
        </div>
      </header>

      <div className="about-grid">
        <div className="about-col">
          <p className="about-summary">{aboutMe.summary}</p>
          <div>
            <p className="pw-label">Highlights</p>
            <ul className="about-highlights" aria-label="Highlights">
              {aboutMe.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="about-skills" role="group" aria-label="Skills">
          <p className="pw-label">Skills</p>
          <dl>
            {aboutMe.skills.map((s) => (
              <div key={s.group}>
                <dt>{s.group}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="about-actions">
        <button type="button" className="btn btn-primary" onClick={(e) => onContact(e.currentTarget)}>
          Contact me
        </button>
        <a className="btn btn-secondary" href={contact.github.href} target="_blank" rel="noopener noreferrer">
          {contact.github.label}
        </a>
        <a className="btn btn-secondary" href={contact.linkedin.href} target="_blank" rel="noopener noreferrer">
          {contact.linkedin.label}
        </a>
        <p className="about-open">{aboutMe.availability}</p>
      </div>
    </div>
  );
}
