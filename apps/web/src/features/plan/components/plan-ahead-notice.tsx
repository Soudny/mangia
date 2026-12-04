import { Link } from 'react-router';
import { useTimingText } from '@/shared/format/use-timing-text';
import { useT } from '@/shared/i18n/use-i18n';
import type { PlannedDish, ShoppingListItem } from '@mangia/contracts/plan';

/** Below this, starting a little early is part of cooking and not worth a notice. */
const WORTH_SAYING_MINUTES = 60;

type Props = { dishes: readonly PlannedDish[]; items: readonly ShoppingListItem[] };

/** The planned dishes that have to be started ahead, and whether shopping has to happen before cook day. */
export function PlanAheadNotice({ dishes, items }: Props) {
  const t = useT();
  const timing = useTimingText();
  const ahead = dishes.filter((dish) => dish.leadMinutes >= WORTH_SAYING_MINUTES);
  if (ahead.length === 0) return null;
  const isShoppingEarly = items.some((item) => !item.hasAtHome && timing.buyBy(item.neededAheadMinutes) !== null);
  return (
    <section className="rounded-md border border-basil/40 bg-basil-soft/40 p-4" aria-label={t('timing.planAhead')}>
      <h2 className="font-semibold">{t('timing.planAhead')}</h2>
      <ul className="mt-1 space-y-1 text-sm">
        {ahead.map((dish) => (
          <li key={dish.id}>
            <Link to={`/dishes/${String(dish.id)}`} className="font-semibold text-basil hover:underline">
              {dish.name}
            </Link>
            : {timing.startAhead(dish.leadMinutes)}
            {dish.aheadComponents.length > 0 ? (
              <span className="text-muted">
                {' '}
                ({t('timing.forDish', { names: dish.aheadComponents.map((component) => component.name).join(', ') })})
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      {isShoppingEarly ? <p className="mt-2 text-sm font-semibold">{t('timing.shopEarly')}</p> : null}
    </section>
  );
}
