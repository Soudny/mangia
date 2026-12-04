import { useTimingText } from '@/shared/format/use-timing-text';
import { useT } from '@/shared/i18n/use-i18n';

type Props = { minutes: number };

/** How long to wait after a step before going on. */
export function StepWait({ minutes }: Props) {
  const t = useT();
  const timing = useTimingText();
  if (minutes <= 0) return null;
  return (
    <p className="mt-1.5 w-fit rounded-full bg-basil-soft px-2.5 py-0.5 text-sm font-semibold">
      {t('timing.wait', { duration: timing.duration(minutes) })}
    </p>
  );
}
