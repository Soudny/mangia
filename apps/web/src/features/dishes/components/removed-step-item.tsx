import { useT } from '@/shared/i18n/use-i18n';
import type { MethodStep } from '../model/instruction-steps';
import { ChangeMark } from './change-mark';
import { StepBody } from './step-body';

type Props = { step: MethodStep; originalName: string };

/** A step only the original has, struck through where it was, without a number. */
export function RemovedStepItem({ step, originalName }: Props) {
  const t = useT();
  return (
    <li className="flex gap-3">
      <span className="num w-6 shrink-0 text-right text-lg leading-snug text-muted">–</span>
      <div className="min-w-0 flex-1">
        <ChangeMark change="removed" tooltip={t('versionDiff.removedStepHelp', { name: originalName })}>
          <StepBody step={step} />
        </ChangeMark>
      </div>
    </li>
  );
}
