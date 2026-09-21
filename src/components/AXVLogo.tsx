/**
 * Inline SVG AXV brand logo component.
 *
 * Renders the geometric AXV monogram as a pure inline SVG — no network
 * requests, instant paint, and inherits `currentColor` so it auto-adapts
 * to light/dark theme.
 *
 * Variants:
 * - `mark`  — bare letterforms (header, footer, inline use)
 * - `badge` — mark inside a rounded-rect badge (app icons, small contexts)
 */

interface AXVLogoProps {
  /** Visual variant of the logo */
  variant?: "mark" | "badge";
  /** Height in px (width scales proportionally) */
  size?: number;
  /** Additional CSS class */
  className?: string;
  /** Accessible label — set to empty string to mark as decorative */
  label?: string;
}

export function AXVLogo({
  variant = "mark",
  size = 28,
  className = "",
  label = "AXV logo",
}: AXVLogoProps) {
  if (variant === "badge") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1024 1024"
        width={size}
        height={size}
        className={className}
        role={label ? "img" : "presentation"}
        aria-label={label || undefined}
        aria-hidden={!label || undefined}
      >
        <rect width="1024" height="1024" rx="180" fill="currentColor" opacity="0.12" />
        <g transform="translate(132,315.136) scale(0.623974)" fill="currentColor">
          <path d="M 564,524 524,591 526,597 532,606 608,606 Z" />
          <path d="M 302,25 24,606 98,606 304,170 441,435 482,370 Z" />
          <path d="M 1193,24 1118,25 904,463 770,200 730,263 904,606 Z" />
          <path d="M 386,24 568,314 385,606 464,604 607,375 751,605 829,606 646,314 829,24 752,24 607,254 465,26 Z" />
        </g>
      </svg>
    );
  }

  /* Default: bare mark — viewBox matches the primary SVG proportions (1218×631) */
  const aspectRatio = 1218 / 631;
  const width = Math.round(size * aspectRatio);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1218 631"
      width={width}
      height={size}
      className={className}
      role={label ? "img" : "presentation"}
      aria-label={label || undefined}
      aria-hidden={!label || undefined}
    >
      <g fill="currentColor">
        <path d="M 564,524 524,591 526,597 532,606 608,606 Z" />
        <path d="M 302,25 24,606 98,606 304,170 441,435 482,370 Z" />
        <path d="M 1193,24 1118,25 904,463 770,200 730,263 904,606 Z" />
        <path d="M 386,24 568,314 385,606 464,604 607,375 751,605 829,606 646,314 829,24 752,24 607,254 465,26 Z" />
      </g>
    </svg>
  );
}
