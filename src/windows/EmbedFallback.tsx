import type { Project } from "@/content/types";

export type FallbackReason = "blocked" | "timeout" | "offline";

/**
 * The line under the title, one per cause. "Info" is the label of the button that opens the info panel.
 */
const REASON_TEXT: Record<FallbackReason, string> = {
  blocked: "This site can't be shown inside this window. You can read about the project under Info.",
  timeout: "The site took too long to load. You can read about the project under Info.",
  offline: "You appear to be offline, so the site can't load. You can read about the project under Info.",
};

/** Shown instead of a live site that can't be shown in a window. Never a blank frame. */
export function EmbedFallback({ project, reason = "blocked" }: { project: Project; reason?: FallbackReason }) {
  return (
    <div className="fb">
      <div className="fb-inner">
        <span className="tile fb-tile" aria-hidden="true">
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
