import { ImageResponse } from "next/og";
import tokens from "../../design/tokens.json";

export const alt = "Anthony Ware, full stack web developer who builds with AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** ImageResponse cannot read CSS variables, so the colors come from the token source. */
const color = (name: string) => tokens.color.tokens.find((t) => t.name === name)!.value;

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: `linear-gradient(135deg, ${color("sky-top")}, ${color("sky-mid")} 50%, ${color("sky-bottom")})`,
        }}
      >
        <div style={{ fontSize: 112, fontWeight: 800, color: color("ink"), letterSpacing: "-0.03em" }}>Anthony Ware</div>
        <div
          style={{
            marginTop: 24,
            fontSize: 44,
            fontWeight: 600,
            color: color("on-dark"),
            background: color("navy"),
            padding: "12px 28px",
            borderRadius: 16,
            alignSelf: "flex-start",
          }}
        >
          Full stack web developer who builds with AI
        </div>
      </div>
    ),
    size,
  );
}
