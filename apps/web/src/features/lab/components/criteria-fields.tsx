import type { UseFormRegisterReturn } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { CRITERIA } from '@mangia/contracts/lab';

type Props = { field: UseFormRegisterReturn };

export function CriteriaFields({ field }: Props) {
  const t = useT();
  return (
    <fieldset>
      <legend className="label">{t('lab.criteria')}</legend>
      <div className="flex flex-wrap gap-3">
        {CRITERIA.map((criterion) => (
          <label key={criterion} className="flex items-center gap-1.5 text-sm">
            <input type="checkbox" value={criterion} {...field} />
            {t(`criteria.${criterion}`)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
