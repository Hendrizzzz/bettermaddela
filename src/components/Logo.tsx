/**
 * The BetterMaddela mark: the boatman of Governor's Rapids standing in his long boat,
 * on Maddela green with a rust waterline, beside the name. Original drawing.
 * An independent project mark, not an official seal.
 */
export function LogoMark({ className = "logo-mark" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect className="logo-tile" width="40" height="40" rx="9" />
      <g className="logo-ink">
        <circle cx="26.6" cy="8.6" r="2.5" />
        <rect x="25.1" y="12.2" width="3" height="11.4" rx="1.5" />
        <path d="M4.5 22.6c3 .9 6.2 1.3 9.5 1.3h12c3.3 0 6.6-.4 9.5-1.3l-3 5.2c-.3.5-.8.8-1.4.8H8.9c-.6 0-1.1-.3-1.4-.8z" />
      </g>
      <path className="logo-pole" d="M31.8 5.2 21.6 33" />
      <rect className="logo-water" x="7" y="31" width="26" height="2.6" rx="1.3" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className={dark ? "logo logo--dark" : "logo"}>
      <LogoMark />
      <span className="logo-word">
        <span className="logo-name">Better<b>Maddela</b><span className="sr-only"> home. </span></span>
        <span className="logo-desc">Civic information for Maddela, Quirino</span>
      </span>
    </span>
  );
}
