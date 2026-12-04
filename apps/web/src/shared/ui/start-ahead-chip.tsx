import { useTimingText } from '../format/use-timing-text';

/** Below this, starting a little early is part of cooking it and not worth a mention. */
const WORTH_SAYING_MINUTES = 60;

type Props = { minutes: number };

/** When to start a dish that is not made all at once, as a chip ("Start the day before"). */
export function StartAheadChip({ minutes }: Props) {
  const timing = useTimingText();
  const text = minutes >= WORTH_SAYING_MINUTES ? timing.startAhead(minutes) : null;
  return text ? <span className="chip border-basil/50 bg-basil-soft font-semibold">{text}</span> : null;
}
