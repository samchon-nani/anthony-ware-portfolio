import { describe, expect, it } from "vitest";
import tokens from "../../design/tokens.json";
import { tokensToCss, type DesignTokens } from "../../scripts/tokens-to-css";

const css = tokensToCss(tokens as DesignTokens);

describe("tokensToCss", () => {
  it("emits colour, radius and z-index variables named like the tokens", () => {
    expect(css).toContain("--sky-top:#f7c873;");
    expect(css).toContain("--radius-xl:20px;");
    expect(css).toContain("--z-welcome:50;");
  });

  it("emits shadow and blur variables", () => {
    expect(css).toContain("--shadow-window:0 30px 60px rgba(18,24,38,0.28);");
    expect(css).toContain("--blur-window:24px;");
  });

  it("emits the font family variable", () => {
    expect(css).toContain("--font-sans:");
  });

  it("emits a class for every type style", () => {
    expect(css).toContain(".display-name{");
    expect(css).toMatch(/\.display-name\{[^}]*font-size:44px/);
    for (const name of ["window-heading", "role", "body", "body-sm", "label", "window-title"]) {
      expect(css).toContain(`.${name}{`);
    }
  });
});
