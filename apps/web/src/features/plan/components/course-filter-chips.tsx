import { useT } from '@/shared/i18n/use-i18n';
import type { CourseFilter } from '../model/course-filter';

type Props = { filters: CourseFilter[]; value: CourseFilter; onChange: (filter: CourseFilter) => void };

export function CourseFilterChips({ filters, value, onChange }: Props) {
  const t = useT();
  const label = (filter: CourseFilter) => {
    if (filter === 'all') return t('cook.allCourses');
    return t(filter === 'other' ? 'courses.other' : `courses.${filter}`);
  };
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('dishes.course')}>
      {filters.map((filter) => (
        <button
          key={filter}
          type="button"
          aria-pressed={filter === value}
          className={`rounded-full border px-3 py-1 text-sm ${filter === value ? 'border-basil bg-basil text-on-basil' : 'border-line bg-surface text-muted hover:text-ink'}`}
          onClick={() => {
            onChange(filter);
          }}
        >
          {label(filter)}
        </button>
      ))}
    </div>
  );
}
