import { useT } from '@/shared/i18n/use-i18n';
import type { Course } from '@mangia/contracts/cookbook';
import type { DishSuggestion } from '@mangia/contracts/plan';
import { SuggestionRow } from './suggestion-row';

type Props = {
  groups: { course: Course | null; items: DishSuggestion[] }[];
  isPicked: (id: number) => boolean;
  onToggle: (id: number) => void;
};

export function SuggestionList({ groups, isPicked, onToggle }: Props) {
  const t = useT();
  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.course ?? 'other'}>
          <h2 className="mb-2 text-sm font-semibold tracking-wide text-basil uppercase">
            {group.course ? t(`courses.${group.course}`) : t('courses.other')}
          </h2>
          <ul className="space-y-2">
            {group.items.map((dish) => (
              <SuggestionRow
                key={dish.id}
                dish={dish}
                isSelected={isPicked(dish.id)}
                onToggle={() => {
                  onToggle(dish.id);
                }}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
