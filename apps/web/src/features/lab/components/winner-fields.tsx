import type { UseFormRegisterReturn } from 'react-hook-form';
import type { MessageKey } from '@/shared/i18n/translate';
import { useT } from '@/shared/i18n/use-i18n';
import { WINNERS, type Winner } from '@mangia/contracts/lab';

type Props = { winner: Winner; field: UseFormRegisterReturn };

const LABELS: Record<Winner, MessageKey> = { a: 'lab.winnerA', b: 'lab.winnerB', draw: 'lab.draw' };

export function WinnerFields({ winner, field }: Props) {
  const t = useT();
  return (
    <fieldset>
      <legend className="label">{t('lab.winner')}</legend>
      <div className="flex flex-wrap gap-2">
        {WINNERS.map((option) => (
          <label
            key={option}
            className={`cursor-pointer rounded-md border px-3 py-1.5 text-sm ${winner === option ? 'border-basil bg-basil-soft' : 'border-line'}`}
          >
            <input type="radio" className="sr-only" value={option} {...field} />
            {t(LABELS[option])}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
