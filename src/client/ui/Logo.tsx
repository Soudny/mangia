/**
 * The Mangia logo, drawn from the brand's SVG files (do not retype the name in a font).
 * The wordmark follows the theme: ink with a basil dot on light, light ink with the light
 * basil dot on dark (the on-dark file). The hang tag stays yellow in both themes.
 * Keep half the tag's height clear around it; minimum sizes: mark 20px, wordmark 88px wide.
 */

const TAG = '#f5c518';
const ON_TAG = '#22302a';

/** The lowercase m used both inside the tag and as the first letter of the wordmark. */
const M_PATHS = (
  <>
    <path d="M0 46V100" />
    <path d="M0 64A18 18 0 0 1 36 64V100" />
    <path d="M36 64A18 18 0 0 1 72 64V100" />
  </>
);

function Tag() {
  return (
    <g transform="rotate(-8 60 60)">
      <path
        d="M18 60L38 30H102V90H38Z M45 60a9 9 0 1 0 -18 0a9 9 0 1 0 18 0Z"
        fill={TAG}
        fillRule="evenodd"
        stroke={TAG}
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <g transform="translate(72 60) scale(0.52) translate(-36 -73)">
        <g fill="none" stroke={ON_TAG} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
          {M_PATHS}
        </g>
      </g>
    </g>
  );
}

function Wordmark() {
  return (
    <>
      <g fill="none" stroke="var(--ink)" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
        {M_PATHS}
        <path d="M150 46V100" />
        <path d="M174 46V100" />
        <path d="M174 68A22 22 0 0 1 218 68V100" />
        <path d="M296 46V113A27 27 0 0 1 245.62 126.5" />
        <path d="M324 46V100" />
        <path d="M402 46V100" />
        <circle cx="123" cy="73" r="27" />
        <circle cx="269" cy="73" r="27" />
        <circle cx="375" cy="73" r="27" />
      </g>
      <circle cx="324" cy="24" r="8.5" fill="var(--basil)" />
    </>
  );
}

/** Tag and wordmark side by side: the default logo. `height` in px. */
export function LogoLockup({ height = 32, className = '' }: { height?: number; className?: string }) {
  return (
    <svg viewBox="0 0 590 156" height={height} width={(height * 590) / 156} role="img" aria-label="Mangia" className={className}>
      <g transform="translate(0 4) scale(1.25)">
        <Tag />
      </g>
      <g transform="translate(168 0)">
        <Wordmark />
      </g>
    </svg>
  );
}

/** The hang tag alone, for small square spaces. */
export function LogoMark({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label="Mangia" className={className}>
      <Tag />
    </svg>
  );
}
