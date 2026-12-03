import { useT } from '@/shared/i18n/use-i18n';
import { instructionSteps } from '../model/instruction-steps';
import { keyed } from '../model/keyed';

type Props = { instructions: string };

/** The method as numbered steps when written that way, otherwise as written. */
export function MethodText({ instructions }: Props) {
  const t = useT();
  if (instructions.trim() === '') return <p className="text-sm text-muted">{t('versions.noInstructions')}</p>;
  const steps = instructionSteps(instructions);
  if (!steps) return <p className="max-w-prose whitespace-pre-line leading-relaxed">{instructions}</p>;
  return (
    <ol className="space-y-3">
      {keyed(steps, (step) => step).map(({ key, item: step }, index) => (
        <li key={key} className="flex gap-3">
          <span className="num w-6 shrink-0 text-right text-lg leading-snug text-basil">{index + 1}</span>
          <p className="max-w-prose leading-relaxed">{step}</p>
        </li>
      ))}
    </ol>
  );
}
