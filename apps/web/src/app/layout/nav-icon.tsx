import type { BackdropIcon } from './backdrop-icons';

type Props = { icon: BackdropIcon; className?: string };

/** A section's icon at tab size: the page's background icon, drawn in thicker strokes so it holds up small. */
export function NavIcon({ icon, className }: Props) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false" className={className}>
      <g transform={icon.transform} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        {icon.paths.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
    </svg>
  );
}
