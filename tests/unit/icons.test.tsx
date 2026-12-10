import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import tokens from "../../design/tokens.json";
import { desktopEntries } from "@/desktop/entries";
import { Icon } from "@/desktop/icons";

const color = (name: string) => tokens.color.tokens.find((t) => t.name === name)!.value;

function contrastWithWhite(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

describe("desktop icons", () => {
  it("gives every desktop icon its own glyph and its own tile color", () => {
    expect(new Set(desktopEntries.map((e) => e.icon)).size).toBe(desktopEntries.length);
    expect(new Set(desktopEntries.map((e) => e.tile)).size).toBe(desktopEntries.length);
  });

  it("draws solid glyphs that stay hidden from screen readers", () => {
    for (const { icon } of desktopEntries) {
      const { container, unmount } = render(<Icon name={icon} />);
      expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
      expect(container.querySelector(".i-main")).not.toBeNull();
      unmount();
    }
  });

  it.each(["navy", "tile-terminal", "tile-board", "tile-api", "tile-how", "tile-contact", "ink-subtle"])(
    "white glyphs reach 4.5:1 on %s",
    (name) => expect(contrastWithWhite(color(name))).toBeGreaterThanOrEqual(4.5),
  );
});
