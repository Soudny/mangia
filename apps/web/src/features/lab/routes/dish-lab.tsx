import { useT } from '@/shared/i18n/use-i18n';
import { EmptyState } from '@/shared/ui/empty-state';
import type { DishLabDetails } from '@mangia/contracts/lab';
import { DishLabHeader } from '../components/dish-lab-header';
import { versionGroups } from '../model/version-groups';
import { VersionReviews } from './version-reviews';

type Props = { lab: DishLabDetails };

/** A dish's lab: each version it was cooked as, with its ratings, ingredient ratings and reviews. */
export function DishLab({ lab }: Props) {
  const t = useT();
  const groups = versionGroups(lab.reviews);
  return (
    <div className="max-w-3xl">
      <DishLabHeader dishId={lab.dishId} dishName={lab.dishName} />
      <p className="-mt-3 mb-6 text-sm text-muted">{t('lab.intro')}</p>
      {groups.length === 0 ? (
        <EmptyState>{t('lab.noReviews')}</EmptyState>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <VersionReviews key={group.versionId} dishId={lab.dishId} group={group} />
          ))}
        </div>
      )}
    </div>
  );
}
