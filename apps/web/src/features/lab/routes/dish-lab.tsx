import { useT } from '@/shared/i18n/use-i18n';
import type { DishLabDetails } from '@mangia/contracts/lab';
import { DishLabHeader } from '../components/dish-lab-header';
import { ProductVerdicts } from '../components/product-verdicts';
import { ReviewList } from './review-list';

type Props = { lab: DishLabDetails };

/** A dish's lab: how it went each time it was cooked in a plan, and which store products work in it. */
export function DishLab({ lab }: Props) {
  const t = useT();
  return (
    <div className="max-w-4xl">
      <DishLabHeader dishId={lab.dishId} dishName={lab.dishName} />
      <p className="-mt-3 mb-6 text-sm text-muted">{t('lab.intro')}</p>
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <section>
          <h2 className="mb-3 font-semibold">{t('lab.reviews')}</h2>
          <ReviewList dishId={lab.dishId} reviews={lab.reviews} />
        </section>
        <aside>
          <h2 className="mb-1 font-semibold">{t('lab.products')}</h2>
          <p className="mb-3 text-xs text-muted">{t('lab.productsHelp')}</p>
          <div className="card p-4">
            <ProductVerdicts verdicts={lab.verdicts} />
          </div>
        </aside>
      </div>
    </div>
  );
}
