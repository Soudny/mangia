import { LogoTag } from './logo-tag';
import { LogoWordmark } from './logo-wordmark';

type Props = { height?: number; className?: string };

const WIDTH = 590;
const HEIGHT = 156;

export function LogoLockup({ height = 32, className = '' }: Props) {
  return (
    <svg
      viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      height={height}
      width={(height * WIDTH) / HEIGHT}
      role="img"
      aria-label="Mangia"
      className={className}
    >
      <g transform="translate(0 4) scale(1.25)">
        <LogoTag />
      </g>
      <g transform="translate(168 0)">
        <LogoWordmark />
      </g>
    </svg>
  );
}
