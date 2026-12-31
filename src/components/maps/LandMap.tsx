type Box = [number, number, number, number];
export interface LandPart { label: string; value: number; tone: "trees" | "crop" | "grass" | "water" | "built" }

/** Five kinds of land, grouped from the reviewed land cover shares. */
export function landParts(share: Record<string, number>): LandPart[] {
  // The source leaves out a kind of land that a place has none of.
  const of = (...keys: string[]) => keys.reduce((sum, key) => sum + (share[key] ?? 0), 0);
  return [
    { label: "trees, orchards included", value: of("Tree cover"), tone: "trees" as const },
    { label: "farmland", value: of("Cropland"), tone: "crop" as const },
    { label: "grass and bare ground", value: of("Grassland", "Bare / sparse vegetation"), tone: "grass" as const },
    { label: "rivers and ponds", value: of("Permanent water bodies"), tone: "water" as const },
    { label: "houses and roads", value: of("Built-up"), tone: "built" as const },
  ].sort((a, b) => b.value - a.value);
}

/** What covers the land, beside the land itself seen from space. `frame` is what the picture covers, `view` the part to show. */
export function LandMap({ src, frame, view = frame, outline, parts, label }: { src: string; frame: Box; view?: Box; outline: string; parts: LandPart[]; label: string }) {
  const [left, top, right, bottom] = frame;
  const [x0, y0, x1, y1] = view;
  return (
    <div className="land" role="img" aria-label={label}>
      <svg viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} aria-hidden="true" focusable="false">
        <defs><clipPath id="land-clip"><path d={outline} /></clipPath></defs>
        <image href={src} x={left} y={top} width={right - left} height={bottom - top} clipPath="url(#land-clip)" preserveAspectRatio="none" />
        <path d={outline} vectorEffect="non-scaling-stroke" />
      </svg>
      <ul aria-hidden="true">
        {parts.map((part) => (
          <li key={part.label}>
            <i className={`land-${part.tone}`} />
            <strong>{part.value >= 1 ? `${Math.round(part.value)}%` : part.value > 0 ? "Under 1%" : "None"}</strong>
            <span>{part.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
