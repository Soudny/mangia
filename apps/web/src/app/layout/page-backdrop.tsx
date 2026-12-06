import { useLocation } from 'react-router';
import { backdropIconFor } from './backdrop-icons';

/**
 * A large icon for the page, tilted in the bottom-right corner behind its content, in basil mixed into the
 * background: a shade darker on the light theme and a shade lighter on the dark one.
 */
export function PageBackdrop() {
  const { pathname } = useLocation();
  const icon = backdropIconFor(pathname);
  if (!icon) return null;
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
      className="backdrop-ink pointer-events-none fixed -right-10 bottom-[calc(var(--tabbar-h)-2.5rem)] z-0 size-64 -rotate-12 md:-right-12 md:-bottom-12 md:size-[26rem]"
    >
      <g transform={icon.transform} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        {icon.paths.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
    </svg>
  );
}
