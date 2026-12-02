import { LogoM } from './logo-m';

export function LogoWordmark() {
  return (
    <>
      <g fill="none" stroke="var(--ink)" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
        <LogoM />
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
