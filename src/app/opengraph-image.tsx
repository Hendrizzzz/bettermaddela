import { ImageResponse } from "next/og";
import { LOGO_PATHS, LOGO_VIEWBOX } from "@/components/Logo";

// Static export pre-renders metadata images at build time.
export const dynamic = "force-static";
export const alt = "BetterMaddela, an independent community guide to Maddela, Quirino";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const colors = { pole: "#ffffff", man: "#7bd3a4", cap: "#e4572e", name: "#ffffff", hull: "#e4572e", plank: "#0c2b2a", water: "#4fc3d9" };

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 72, backgroundColor: "#0c2b2a", color: "#ffffff" }}>
        <svg width="1056" height="203" viewBox={LOGO_VIEWBOX}>
          {LOGO_PATHS.map(({ part, d, stroke }) => (
            <path key={d} d={d} fill={stroke ? "none" : colors[part]} stroke={stroke ? colors[part] : "none"} strokeWidth={stroke ?? 0} strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </svg>
        <div style={{ display: "flex", marginTop: 64, fontSize: 28, color: "#bcd9dd" }}>Independent community guide to Maddela, Quirino. Not a government website.</div>
      </div>
    ),
    size,
  );
}
