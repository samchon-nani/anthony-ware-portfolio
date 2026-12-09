"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Project } from "@/content/types";

interface Props {
  project: Project;
  onRequestAccess: (from?: HTMLElement) => void;
}

/** For a project that can't be tried live yet: a strip of screenshots and the ways to follow up. */
export function Walkthrough({ project, onRequestAccess }: Props) {
  const shots = project.screenshots ?? [];
  const github = project.links.find((l) => l.label === "GitHub");
  const stripRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);

  // The arrows only make sense when the screenshots overflow the strip.
  const [overflow, setOverflow] = useState(false);
  useLayoutEffect(() => {
    const strip = stripRef.current;
    if (!strip || typeof ResizeObserver === "undefined") return;
    const measure = () => setOverflow(strip.scrollWidth > strip.clientWidth + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(strip);
    return () => ro.disconnect();
  }, [shots.length]);

  function go(i: number) {
    const target = Math.max(0, Math.min(shots.length - 1, i));
    // A button that is about to disable itself would drop focus to the page: hand it to the other one.
    if (target <= 0) nextRef.current?.focus();
    else if (target >= shots.length - 1) prevRef.current?.focus();
    setIndex(target);
    const strip = stripRef.current;
    const fig = strip?.children[target] as HTMLElement | undefined;
    if (strip && fig) strip.scrollTo({ left: fig.offsetLeft });
  }

  function onScroll() {
    const strip = stripRef.current;
    if (!strip) return;
    // Scrolled all the way to either end: that figure is the current one, even if it cannot reach the left edge.
    if (strip.scrollLeft <= 0) return setIndex(0);
    if (strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1) return setIndex(shots.length - 1);
    const figs = Array.from(strip.children) as HTMLElement[];
    let best = 0;
    figs.forEach((f, i) => {
      if (Math.abs(f.offsetLeft - strip.scrollLeft) < Math.abs(figs[best].offsetLeft - strip.scrollLeft)) best = i;
    });
    setIndex(best);
  }

  return (
    <section className="wt" aria-label="Walkthrough">
      <p className="wt-notice">
        <span className="wt-pill">Walkthrough</span>
        <span>Guest demo coming soon. Until then, here&apos;s a tour.</span>
      </p>
      <div ref={stripRef} className="wt-strip" role="group" aria-label="Screenshots" tabIndex={0} onScroll={onScroll}>
        {shots.map((s) => (
          <figure key={s.src} className="wt-fig">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} alt="" className="wt-img" />
            <figcaption>{s.caption}</figcaption>
          </figure>
        ))}
      </div>
      {shots.length > 1 && overflow && (
        <div className="wt-nav">
          <button ref={prevRef} type="button" className="btn btn-secondary wt-arrow" aria-label="Previous screenshot" disabled={index === 0} onClick={() => go(index - 1)}>
            &#8592;
          </button>
          <button ref={nextRef} type="button" className="btn btn-secondary wt-arrow" aria-label="Next screenshot" disabled={index === shots.length - 1} onClick={() => go(index + 1)}>
            &#8594;
          </button>
          <span className="wt-count">
            {index + 1} of {shots.length}
          </span>
        </div>
      )}
      <div className="wt-actions">
        <button type="button" className="btn btn-secondary" onClick={(e) => onRequestAccess(e.currentTarget)}>
          Request access
        </button>
        {github && (
          <a className="btn btn-secondary" href={github.href} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        )}
      </div>
    </section>
  );
}
