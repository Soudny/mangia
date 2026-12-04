import { Link } from 'react-router';
import { useTimingText } from '@/shared/format/use-timing-text';
import { useT } from '@/shared/i18n/use-i18n';
import { dishPath } from '../model/dishes-path';
import { keyed } from '../model/keyed';
import type { Prerequisite } from '../model/prerequisites';
import { LineAmount } from './line-amount';

type Props = {
  prerequisites: Prerequisite[];
  isBusy: boolean;
  onBuyInstead: (prerequisite: Prerequisite) => void;
  onCanBuy: (componentId: number) => void;
};

/** The components a recipe needs made ahead, each with a way to buy it instead. */
export function PrerequisitesCard({ prerequisites, isBusy, onBuyInstead, onCanBuy }: Props) {
  const t = useT();
  const timing = useTimingText();
  return (
    <section className="rounded-md border border-basil/40 bg-basil-soft/40 p-4" aria-label={t('versions.prepareAhead')}>
      <h3 className="font-semibold">{t('versions.prepareAhead')}</h3>
      <p className="text-sm text-muted">{t('versions.prepareAheadHelp')}</p>
      <ul className="mt-3 divide-y divide-line">
        {keyed(prerequisites, (prerequisite) => String(prerequisite.component.id)).map(({ key, item: prerequisite }) => (
          <li key={key} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <Link to={dishPath(prerequisite.component.id)} className="font-semibold text-basil hover:underline">
                  {prerequisite.component.name}
                </Link>
                <span className="text-sm text-muted">
                  <LineAmount quantity={prerequisite.quantity} unit={prerequisite.unit} />
                  {prerequisite.note ? ` · ${prerequisite.note}` : null}
                </span>
              </p>
              {prerequisite.leadMinutes > 0 ? <p className="text-sm font-semibold">{timing.startAhead(prerequisite.leadMinutes)}</p> : null}
              {prerequisite.storeBought ? (
                <p className="text-xs text-muted">{t('versions.orBuy', { name: prerequisite.storeBought.name })}</p>
              ) : null}
            </div>
            {prerequisite.storeBought ? (
              <button
                type="button"
                className="btn-secondary"
                disabled={isBusy}
                onClick={() => {
                  onBuyInstead(prerequisite);
                }}
              >
                {t('versions.buyInsteadVariation', { name: prerequisite.storeBought.name })}
              </button>
            ) : (
              <button
                type="button"
                className="btn-ghost"
                disabled={isBusy}
                title={t('versions.canBuyTooHelp')}
                onClick={() => {
                  onCanBuy(prerequisite.component.id);
                }}
              >
                {t('versions.canBuyToo')}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
