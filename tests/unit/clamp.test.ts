import { describe, expect, it } from "vitest";
import { clampToArea, fitToArea, FIT_GAP, MIN_VISIBLE_X, TITLEBAR_H } from "@/desktop/clamp";

const area = { w: 1280, h: 640 };
const win = (x: number, y: number, w = 720, h = 520) => ({ x, y, w, h });

describe("clampToArea", () => {
  it("leaves a window that is fully inside untouched", () => {
    expect(clampToArea(win(80, 60), area)).toEqual(win(80, 60));
  });

  it("never lets the title bar rise above the area", () => {
    expect(clampToArea(win(80, -200), area).y).toBe(0);
  });

  it("never lets the title bar sit below the area bottom minus the title bar height", () => {
    expect(clampToArea(win(80, 5000), area).y).toBe(area.h - TITLEBAR_H);
  });

  it("keeps a usable strip of the title bar inside on the right", () => {
    expect(clampToArea(win(5000, 60), area).x).toBe(area.w - MIN_VISIBLE_X);
  });

  it("keeps a usable strip of the title bar inside on the left", () => {
    expect(clampToArea(win(-5000, 60), area).x).toBe(MIN_VISIBLE_X - 720);
  });

  it("uses the window width as the strip when the window is narrower than the minimum", () => {
    const r = clampToArea(win(-5000, 60, 100), area);
    expect(r.x).toBe(0);
    expect(clampToArea(win(5000, 60, 100), area).x).toBe(area.w - 100);
  });

  it("shrinks a window that is larger than the area", () => {
    const r = clampToArea(win(0, 0, 2000, 2000), area);
    expect(r.w).toBe(area.w);
    expect(r.h).toBe(area.h);
  });

  it("re-clamps a window that no longer fits after the area shrinks", () => {
    const r = clampToArea(win(900, 500), { w: 1000, h: 400 });
    expect(r.x).toBe(1000 - MIN_VISIBLE_X);
    expect(r.y).toBe(400 - TITLEBAR_H);
  });
});

describe("fitToArea", () => {
  it("leaves a window that already fits", () => {
    expect(fitToArea(win(160, 60), area)).toEqual(win(160, 60));
  });

  it("shrinks and slides a window that is taller than the area", () => {
    const r = fitToArea(win(192, 92, 1100, 780), area);
    expect(r.h).toBe(area.h - FIT_GAP);
    expect(r.y + r.h).toBeLessThanOrEqual(area.h);
    expect(r.x + r.w).toBeLessThanOrEqual(area.w);
  });

  it("slides a window back in from the right edge", () => {
    const r = fitToArea(win(1200, 60, 720, 400), area);
    expect(r.x).toBe(area.w - 720 - FIT_GAP);
  });
});
