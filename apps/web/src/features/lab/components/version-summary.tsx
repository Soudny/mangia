import { useT } from '@/shared/i18n/use-i18n';
import { VerdictBadge } from '@/shared/products/verdict-badge';
import { Stars } from '@/shared/ui/stars';
import type { VersionGroup } from '../model/version-groups';

type Props = { group: VersionGroup };

/** A version's rating over its reviews, and how the products used in it worked. */
export function VersionSummary({ group }: Props) {
  const t = useT();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {group.rating === null ? (
          <span className="text-sm text-muted">{t('lab.noRating')}</span>
        ) : (
          <>
            <Stars rating={group.rating} size="lg" />
            <span className="num font-semibold">{group.rating.toFixed(2)}</span>
          </>
        )}
        <span className="text-sm text-muted">{t('lab.reviewCount', { count: group.reviews.length, rated: group.ratedCount })}</span>
      </div>
      {group.products.length > 0 ? (
        <div>
          <h3 className="mb-1 text-sm font-medium">{t('lab.ingredientRatings')}</h3>
          <ul className="divide-y divide-line text-sm">
            {group.products.map((product) => (
              <li
                key={`${String(product.ingredientId)}-${product.ean}`}
                className="grid grid-cols-[1fr_auto] items-center gap-x-3 py-1.5 sm:grid-cols-[minmax(0,10rem)_1fr_auto]"
              >
                <span className="col-span-2 truncate text-xs text-muted sm:col-span-1 sm:text-sm">{product.ingredientName}</span>
                <span className="min-w-0 truncate" title={product.label}>
                  {product.label}
                </span>
                {product.verdict ? <VerdictBadge verdict={product.verdict} /> : <span />}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
