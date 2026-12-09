import type { Project } from "@/content/types";

export type FallbackReason = "blocked" | "timeout" | "offline";

/**
 * The line under the title. "blocked" is the approved wording (design/prototype/Fallback.dc.html). The other two
 * causes have no approved wording yet: they are minimal and factual, and wait for the owner's review.
 */
const REASON_TEXT: Record<FallbackReason, string> = {
  blocked: "Its site doesn't allow being shown inside another page. Everything else about it is in the panel.",
  timeout: "The site didn't load in time. Everything else about it is in the panel.",
  offline: "You appear to be offline, so the site can't load here. Everything else about it is in the panel.",
};

/** Shown instead of a live site that can't be shown in a window. Never a blank frame. */
export function EmbedFallback({ project, reason = "blocked" }: { project: Project; reason?: FallbackReason }) {
  return (
    <div className="fb">
      <div className="fb-inner">
        <span className="tile tile-neutral fb-tile" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
          </svg>
        </span>
        <h3 className="fb-title">This project opens best in its own tab</h3>
        <p className="fb-text">{REASON_TEXT[reason]}</p>
        <a className="btn btn-primary" href={project.url} target="_blank" rel="noopener noreferrer">
          Open in new tab
        </a>
      </div>
    </div>
  );
}
