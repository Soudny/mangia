import { useT } from '@/shared/i18n/use-i18n';
import { VerdictBadge } from '@/shared/products/verdict-badge';
import type { JudgedProduct, ProductVerdict, ReviewIngredient } from '@mangia/contracts/lab';
import { productChoices } from '../model/review-draft';
import { VerdictPicker } from './verdict-picker';

type Props = {
  ingredient: ReviewIngredient;
  used: JudgedProduct | undefined;
  onProduct: (product: { ean: string; label: string } | null) => void;
  onSearch: () => void;
  onVerdict: (verdict: ProductVerdict | null) => void;
};

const NONE = '';
const SEARCH = 'search';

/** An ingredient the dish used: which store product it was, and how it worked. */
export function ReviewIngredientRow({ ingredient, used, onProduct, onSearch, onVerdict }: Props) {
  const t = useT();
  const choices = productChoices(ingredient, used);
  return (
    <li className="space-y-2 border-t border-line py-3 first:border-t-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="min-w-0 flex-1 font-medium">{ingredient.name}</span>
        <select
          className="input w-full py-1 text-sm sm:w-64"
          aria-label={t('plan.productFor', { name: ingredient.name })}
          value={used?.ean ?? NONE}
          onChange={(event) => {
            const ean = event.target.value;
            if (ean === SEARCH) onSearch();
            else onProduct(choices.find((product) => product.ean === ean) ?? null);
          }}
        >
          <option value={NONE}>{t('plan.notSaid')}</option>
          {choices.map((product) => (
            <option key={product.ean} value={product.ean}>
              {product.label}
            </option>
          ))}
          <option value={SEARCH}>{t('plan.otherProduct')}</option>
        </select>
      </div>
      {used ? <VerdictPicker product={used.label} value={used.verdict} onChange={onVerdict} /> : null}
      {ingredient.earlier.length > 0 ? (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          {t('plan.earlier')}
          {ingredient.earlier.map((product) => (
            <span key={product.ean} className="inline-flex items-center gap-1">
              {product.label}
              {product.verdict ? <VerdictBadge verdict={product.verdict} /> : null}
            </span>
          ))}
        </p>
      ) : null}
    </li>
  );
}
