import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/content/types";
import { Walkthrough } from "@/windows/Walkthrough";

// Test-only fixture: no real project uses walkthrough mode now.
const project: Project = {
  id: "fixture",
  slug: "fixture",
  name: "Fixture",
  shortName: "Fixture",
  featured: false,
  mode: "walkthrough",
  url: "https://example.test/",
  tile: "neutral",
  stack: [],
  what: "",
  why: "",
  shows: "",
  links: [
    { label: "GitHub", href: "https://github.com/example/fixture" },
    { label: "Request access", href: "mailto:someone@example.test" },
  ],
  screenshots: [
    { src: "/one.svg", caption: "First shot" },
    { src: "/two.svg", caption: "Second shot" },
    { src: "/three.svg", caption: "Third shot" },
  ],
};

/** jsdom has no layout: pretend the strip is `scroll` wide inside a `client` wide box. */
function mockLayout(scroll: number, client: number) {
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scroll);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(client);
}

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  HTMLElement.prototype.scrollTo = vi.fn() as unknown as typeof HTMLElement.prototype.scrollTo;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Walkthrough", () => {
  it("renders the region with every screenshot and caption, and the GitHub link", () => {
    mockLayout(900, 300);
    render(<Walkthrough project={project} onRequestAccess={() => {}} />);
    expect(screen.getByRole("region", { name: "Walkthrough" })).toBeInTheDocument();
    expect(document.querySelectorAll("figure")).toHaveLength(3);
    for (const c of ["First shot", "Second shot", "Third shot"]) expect(screen.getByText(c)).toBeInTheDocument();
    expect(document.querySelectorAll("figure img")[1]).toHaveAttribute("src", "/two.svg");
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/example/fixture");
  });

  it("Next and Previous update the count", () => {
    mockLayout(900, 300);
    render(<Walkthrough project={project} onRequestAccess={() => {}} />);
    const next = screen.getByRole("button", { name: "Next screenshot" });
    const prev = screen.getByRole("button", { name: "Previous screenshot" });
    expect(screen.getByText("1 of 3")).toBeInTheDocument();
    expect(prev).toBeDisabled();
    fireEvent.click(next);
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
    fireEvent.click(next);
    expect(screen.getByText("3 of 3")).toBeInTheDocument();
    expect(next).toBeDisabled();
    fireEvent.click(prev);
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
  });

  it("hands focus to the other button when one disables itself at an end", () => {
    mockLayout(900, 300);
    render(<Walkthrough project={project} onRequestAccess={() => {}} />);
    const next = screen.getByRole("button", { name: "Next screenshot" });
    const prev = screen.getByRole("button", { name: "Previous screenshot" });
    next.focus();
    fireEvent.click(next);
    fireEvent.click(next);
    expect(next).toBeDisabled();
    expect(prev).toHaveFocus();
    fireEvent.click(prev);
    fireEvent.click(prev);
    expect(prev).toBeDisabled();
    expect(next).toHaveFocus();
  });

  it("calls onRequestAccess with the clicked button as the opener", () => {
    mockLayout(900, 300);
    const onRequestAccess = vi.fn();
    render(<Walkthrough project={project} onRequestAccess={onRequestAccess} />);
    const button = screen.getByRole("button", { name: "Request access" });
    fireEvent.click(button);
    expect(onRequestAccess).toHaveBeenCalledTimes(1);
    expect(onRequestAccess).toHaveBeenCalledWith(button);
  });

  it("hides the navigation when the screenshots fit the strip", () => {
    mockLayout(300, 300);
    render(<Walkthrough project={project} onRequestAccess={() => {}} />);
    expect(screen.queryByRole("button", { name: "Next screenshot" })).toBeNull();
    expect(screen.queryByText(/\d of \d/)).toBeNull();
  });
});
