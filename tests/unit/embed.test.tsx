import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { projects } from "@/content/projects";
import { ProjectWindow } from "@/windows/ProjectWindow";

const live = projects.find((p) => p.slug === "space-trader")!;
const link = { ...live, mode: "link" as const };

function mount(project = live) {
  return render(<ProjectWindow project={project} mobile={false} onRequestAccess={() => {}} />);
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("embed fallback", () => {
  it("shows at once when the project mode is link", () => {
    mount(link);
    expect(screen.getByText("This project opens best in its own tab")).toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();
    const a = screen.getAllByRole("link", { name: "Open in new tab" })[0];
    expect(a).toHaveAttribute("href", live.url);
    expect(a).toHaveAttribute("target", "_blank");
    expect(a).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("shows when the frame has not loaded after 8000 ms", () => {
    mount();
    const frame = document.querySelector("iframe")!;
    expect(frame).toHaveAttribute("title", live.name);
    expect(frame).toHaveAttribute("loading", "lazy");
    expect(frame).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    act(() => {
      vi.advanceTimersByTime(7999);
    });
    expect(screen.queryByText("This project opens best in its own tab")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText("This project opens best in its own tab")).toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("does not show when the frame loads in time", () => {
    mount();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    fireEvent.load(document.querySelector("iframe")!);
    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(screen.queryByText("This project opens best in its own tab")).toBeNull();
    expect(document.querySelector("iframe")).not.toBeNull();
  });

  it("shows an offline reason at once when the browser is offline", () => {
    const spy = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    mount();
    expect(screen.getByText("This project opens best in its own tab")).toBeInTheDocument();
    expect(screen.getByText(/offline/)).toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();
    spy.mockRestore();
  });

  it("swaps to the fallback on the offline event and back to the frame on the online event", () => {
    mount();
    expect(document.querySelector("iframe")).not.toBeNull();
    act(() => {
      window.dispatchEvent(new Event("offline"));
    });
    expect(screen.getByText(/offline/)).toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();
    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    expect(document.querySelector("iframe")).not.toBeNull();
    expect(screen.queryByText("This project opens best in its own tab")).toBeNull();
  });

  it("says the site was slow, not that it blocks framing, when it times out", () => {
    mount();
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(screen.getByText(/didn't load in time/)).toBeInTheDocument();
    expect(screen.queryByText(/doesn't allow being shown/)).toBeNull();
  });

  it("creates no frame, and starts no timer, until the client has settled", () => {
    render(<ProjectWindow project={live} mobile={false} onRequestAccess={() => {}} settled={false} />);
    expect(document.querySelector("iframe")).toBeNull();
    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(screen.queryByText("This project opens best in its own tab")).toBeNull();
  });
});
