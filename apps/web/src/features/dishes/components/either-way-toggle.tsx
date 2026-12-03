import { useT } from '@/shared/i18n/use-i18n';
import type { NamedRef } from '@mangia/contracts/cookbook';

type Props = {
  value: NamedRef;
  counterpart: NamedRef | null;
  isPairing: boolean;
  onSwitch: (ref: NamedRef) => void;
  onPair: () => void;
};

/** Buy or make: switches a line between an ingredient and the component that makes it, or offers to pair them. */
export function EitherWayToggle({ value, counterpart, isPairing, onSwitch, onPair }: Props) {
  const t = useT();
  if (!counterpart) {
    return (
      <button
        type="button"
        className="text-xs text-muted hover:text-basil hover:underline disabled:opacity-50"
        disabled={isPairing}
        title={t('versions.eitherWayHelp')}
        onClick={onPair}
      >
        ⇄ {t('versions.eitherWay')}
      </button>
    );
  }
  const choice = (type: NamedRef['type'], label: string) => {
    const isActive = value.type === type;
    return (
      <button
        type="button"
        aria-pressed={isActive}
        className={`px-2.5 py-0.5 text-xs font-semibold ${isActive ? 'bg-basil text-on-basil' : 'bg-surface text-muted hover:text-ink'}`}
        onClick={() => {
          if (!isActive) onSwitch(counterpart);
        }}
      >
        {label}
      </button>
    );
  };
  return (
    <div className="flex items-center gap-2">
      <div role="group" aria-label={t('versions.eitherWay')} className="inline-flex overflow-hidden rounded-full border border-line-strong">
        {choice('ingredient', t('versions.buy'))}
        {choice('component', t('versions.make'))}
      </div>
      <span className="text-xs text-muted">{t(value.type === 'ingredient' ? 'versions.boughtHint' : 'versions.madeHint')}</span>
    </div>
  );
}
