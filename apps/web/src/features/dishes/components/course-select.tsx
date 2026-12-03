import type { UseFormRegisterReturn } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { COURSES } from '@mangia/contracts/cookbook';

type Props = { id: string; registration: UseFormRegisterReturn };

/** Picks the kind of meal a dish is; empty means not set. */
export function CourseSelect({ id, registration }: Props) {
  const t = useT();
  return (
    <div>
      <label className="label" htmlFor={id}>
        {t('dishes.course')}
      </label>
      <select id={id} className="input sm:w-60" {...registration}>
        <option value="">{t('dishes.noCourse')}</option>
        {COURSES.map((course) => (
          <option key={course} value={course}>
            {t(`courses.${course}`)}
          </option>
        ))}
      </select>
    </div>
  );
}
