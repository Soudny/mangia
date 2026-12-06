/** The Mangia price tag from the logo, with its M, as line paths on a 120×120 grid. */
export const PRICE_TAG_PATHS = [
  'M18 60L38 30H102V90H38Z',
  'M45 60A9 9 0 1 0 27 60A9 9 0 1 0 45 60Z',
  'M53.3 46V74',
  'M53.3 55.3A9.4 9.4 0 0 1 72 55.3V74',
  'M72 55.3A9.4 9.4 0 0 1 90.7 55.3V74',
] as const;

export const PRICE_TAG_TILT = 'rotate(-8 60 60)';

type Props = { className?: string };

/** The Mangia price tag as a small line icon, in the current text colour. */
export function PriceTagIcon({ className = 'size-5' }: Props) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" className={className}>
      <g transform={PRICE_TAG_TILT} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        {PRICE_TAG_PATHS.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
    </svg>
  );
}
