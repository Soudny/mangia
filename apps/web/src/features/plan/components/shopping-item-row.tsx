import type { ReactNode } from 'react';
import { useTimingText } from '@/shared/format/use-timing-text';
import { useT } from '@/shared/i18n/use-i18n';
import type { ShoppingListItem } from '@mangia/contracts/plan';
import { amountsText } from '../model/shopping-list';

type Props = {
  item: ShoppingListItem;
  isOpen: boolean;
  onToggleAtHome: () => void;
  onOpen: () => void;
  /** The item's options, shown under it while open. */
  children?: ReactNode;
};

export function ShoppingItemRow({ item, isOpen, onToggleAtHome, onOpen, children }: Props) {
  const t = useT();
  const buyBy = useTimingText().buyBy(item.neededAheadMinutes);
  const [preferred, ...alternatives] = item.products;
  return (
    <li className={item.hasAtHome ? 'bg-paper' : ''}>
      <div className="flex items-center gap-3 px-3 py-2">
        <input
          type="checkbox"
          className="size-4 shrink-0"
          checked={item.hasAtHome}
          onChange={onToggleAtHome}
          aria-label={t('shop.haveItFor', { name: item.name })}
          title={t('shop.haveIt')}
        />
        <button type="button" className="min-w-0 flex-1 text-left" aria-expanded={isOpen} onClick={onOpen}>
          <span className={item.hasAtHome ? 'text-muted line-through' : 'font-medium'}>{item.name}</span>
          <span className="num ml-2 text-sm text-muted">{amountsText(t, item)}</span>
          {buyBy && !item.hasAtHome ? <span className="ml-2 text-xs font-semibold text-basil">{buyBy}</span> : null}
          {preferred ? (
            <span className="block truncate text-xs text-muted">
              {preferred.label}
              {alternatives.length > 0 ? ` · ${t('ingredients.alternativesCount', { count: alternatives.length })}` : ''}
            </span>
          ) : null}
          {item.hasAtHome
            ? null
            : item.avoid.map((product) => (
                <span key={product.ean} className="block text-xs text-danger">
                  ⚠ {t('shop.avoidIn', { product: product.label, dishes: product.dishNames.join(', ') })}
                </span>
              ))}
          {item.hasAtHome
            ? null
            : item.worksWell.map((product) => (
                <span key={product.ean} className="block text-xs text-basil">
                  ✓{' '}
                  {product.ean === preferred?.ean
                    ? t('shop.worksWellIn', { dishes: product.dishNames.join(', ') })
                    : t('shop.mightPrefer', { product: product.label, dishes: product.dishNames.join(', ') })}
                </span>
              ))}
        </button>
        <button type="button" className="shrink-0 text-sm text-basil hover:underline" onClick={onOpen}>
          {isOpen ? t('common.close') : t('shop.options')}
        </button>
      </div>
      {isOpen ? <div className="border-t border-line bg-paper px-3 py-3">{children}</div> : null}
    </li>
  );
}
