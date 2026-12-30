import { useT } from '@/shared/i18n/use-i18n';
import type { FreezableComponent } from '@mangia/contracts/plan';

type Props = { components: readonly FreezableComponent[]; isBusy: boolean; onToggle: (component: FreezableComponent) => void };

/** The components the cook may have premade in the freezer: ticking one takes it out of the timeline and the shopping. */
export function FreezerCard({ components, isBusy, onToggle }: Props) {
  const t = useT();
  return (
    <section className="rounded-md border border-basil/40 bg-basil-soft/40 p-4" aria-labelledby="freezer-title" aria-busy={isBusy}>
      <h2 id="freezer-title" className="font-semibold">
        {t('plan.freezerTitle')}
      </h2>
      <p className="text-sm text-muted">{t('plan.freezerHelp')}</p>
      <ul className="mt-3 space-y-2">
        {components.map((component) => (
          <li key={component.id}>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 size-4 shrink-0"
                checked={component.isFrozen}
                disabled={isBusy}
                onChange={() => {
                  onToggle(component);
                }}
              />
              <span>
                <span className="font-semibold">{component.name}</span>{' '}
                <span className="text-sm text-muted">
                  {t('plan.forDishes', { names: component.forDishes.join(', ') })}
                  {component.isFrozen ? ` · ${t('plan.frozenSkipped')}` : ''}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
