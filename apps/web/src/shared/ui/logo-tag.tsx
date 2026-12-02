import { LogoM } from './logo-m';

const TAG_YELLOW = '#f5c518';
const ON_TAG = '#22302a';

export function LogoTag() {
  return (
    <g transform="rotate(-8 60 60)">
      <path
        d="M18 60L38 30H102V90H38Z M45 60a9 9 0 1 0 -18 0a9 9 0 1 0 18 0Z"
        fill={TAG_YELLOW}
        fillRule="evenodd"
        stroke={TAG_YELLOW}
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <g transform="translate(72 60) scale(0.52) translate(-36 -73)">
        <g fill="none" stroke={ON_TAG} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
          <LogoM />
        </g>
      </g>
    </g>
  );
}
