import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { DishSuggestion, ResolveProblem } from '../../shared/plan';
import { tierClass } from '../features/cookbook/LinesEditor';
import { useMenus } from '../features/menus/api';
import { useMenuSuggestion, useSuggestions } from '../features/plan/api';
import { ShoppingPanel } from '../features/plan/ShoppingPanel';
import { useT, type TFunction } from '../i18n/i18n';
import { errorMessage } from '../lib/errors';
import { Alert, EmptyState, PageHeader, Spinner } from '../ui/Field';

function problemText(t: TFunction, p: ResolveProblem) {
  if (p.code === 'noMainVersion') return t('cook.problemNoMain', { dish: p.dishName });
  if (p.code === 'loop') return t('cook.problemLoop', { dish: p.dishName });
  return t('cook.problemNoOption', { dish: p.dishName, slot: p.slotName ?? '' });
}

export function CookPage() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const menuId = Number(params.get('menu')) || undefined;
  const menus = useMenus();
  const suggestions = useSuggestions(menuId);
  const [selected, setSelected] = useState<number[]>([]);
  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div>
      <PageHeader title={t('cook.title')}>
        <Link to="/pantry" className="btn-secondary">
          {t('cook.editPantry')}
        </Link>
      </PageHeader>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <label className="text-sm text-ink-soft" htmlFor="cook-menu">
          {t('cook.filterMenu')}
        </label>
        <select
          id="cook-menu"
          className="input w-auto"
          value={menuId ?? ''}
          onChange={(e) => (setSelected([]), setParams(e.target.value ? { menu: e.target.value } : {}))}
        >
          <option value="">{t('cook.allDishes')}</option>
          {menus.data?.map((m) => (
            <option key={m.id} value={m.id}>
              {t('cook.onMenu', { menu: m.name })}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="min-w-0 space-y-6">
          {suggestions.isPending ? (
            <Spinner label={t('common.loading')} />
          ) : suggestions.isError ? (
            <Alert>{errorMessage(suggestions.error, t('common.somethingWrong'))}</Alert>
          ) : (
            <>
              {suggestions.data.hints.length > 0 && (
                <section className="rounded-xl border border-tag/60 bg-tag/10 p-4">
                  <h2 className="mb-2 text-sm font-semibold">{t('cook.hints')}</h2>
                  <ul className="space-y-1 text-sm">
                    {suggestions.data.hints.map((h) => (
                      <li key={h.ingredient.id}>
                        {t('cook.hint', { ingredient: h.ingredient.name, dishes: h.unlocks.map((u) => u.name).join(', ') })}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {suggestions.data.dishes.length === 0 ? (
                <EmptyState>{t('cook.noDishes')}</EmptyState>
              ) : (
                <ul className="space-y-2">
                  {suggestions.data.dishes.map((d) => (
                    <SuggestionRow key={d.id} dish={d} selected={selected.includes(d.id)} onToggle={() => toggle(d.id)} />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <aside className="space-y-6">
          <MenuSuggester menuId={menuId} onSelect={setSelected} />
          {selected.length > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span>{t('cook.selected', { count: selected.length })}</span>
              <button type="button" className="text-ink-soft hover:underline" onClick={() => setSelected([])}>
                {t('cook.clearSelection')}
              </button>
            </div>
          )}
          <ShoppingPanel key={selected.join(',')} dishIds={selected} />
        </aside>
      </div>
    </div>
  );
}

function SuggestionRow({ dish: d, selected, onToggle }: { dish: DishSuggestion; selected: boolean; onToggle: () => void }) {
  const t = useT();
  return (
    <li className={`card flex items-start gap-3 p-3 ${selected ? 'border-accent' : ''}`}>
      <input type="checkbox" className="mt-1.5" checked={selected} onChange={onToggle} aria-label={t('cook.select')} disabled={Boolean(d.problem)} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/dishes/${d.id}`} className="font-medium hover:text-accent">
            {d.name}
          </Link>
          {d.problem ? null : d.cookable ? (
            <span className="chip border-accent/50 bg-accent-soft text-ink">{t('cook.cookable')}</span>
          ) : (
            <span className="chip">{t('cook.missingCount', { count: d.missing.length })}</span>
          )}
          {!d.problem && <span className={`chip ${tierClass[d.quality]}`}>{t(`tiers.${d.quality}`)}</span>}
        </div>
        {d.problem && <p className="mt-1 text-sm text-danger">{problemText(t, d.problem)}</p>}
        {!d.problem && d.missing.length > 0 && <p className="mt-1 text-sm text-ink-soft">{t('cook.missing', { items: d.missing.map((m) => m.name).join(', ') })}</p>}
        {!d.problem && d.choices.length > 0 && (
          <p className="mt-1 text-xs text-ink-soft">
            {t('cook.using', { choices: d.choices.map((c) => `${c.slotName}: ${c.ref.name}`).join(' · ') })}
          </p>
        )}
      </div>
    </li>
  );
}

function MenuSuggester({ menuId, onSelect }: { menuId?: number; onSelect: (ids: number[]) => void }) {
  const t = useT();
  const [n, setN] = useState(3);
  const suggest = useMenuSuggestion();
  return (
    <section className="card space-y-3 p-4">
      <h2 className="font-semibold">{t('cook.suggestMenu')}</h2>
      <p className="text-xs text-ink-soft">{t('cook.suggestHelp')}</p>
      <div className="flex items-end gap-2">
        <div>
          <label className="label" htmlFor="suggest-n">
            {t('cook.howMany')}
          </label>
          <input id="suggest-n" type="number" min={1} max={20} className="input num w-20 text-base" value={n} onChange={(e) => setN(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} />
        </div>
        <button type="button" className="btn-secondary" disabled={suggest.isPending} onClick={() => suggest.mutate({ n, menuId })}>
          {t('cook.suggest')}
        </button>
      </div>
      {suggest.isError && <Alert>{errorMessage(suggest.error, t('common.somethingWrong'))}</Alert>}
      {suggest.data && (
        <div className="space-y-2 text-sm">
          <ol className="list-decimal space-y-1 pl-5">
            {suggest.data.picks.map((p) => (
              <li key={p.id}>
                <span className="font-medium">{p.name}</span>
                {p.newToBuy.length > 0 && <span className="text-ink-soft"> · +{p.newToBuy.map((i) => i.name).join(', ')}</span>}
              </li>
            ))}
          </ol>
          <p>
            <span className="font-medium">{t('cook.toBuy')}: </span>
            {suggest.data.toBuy.length ? suggest.data.toBuy.map((i) => i.name).join(', ') : t('cook.nothingToBuy')}
          </p>
          {suggest.data.picks.length > 0 && (
            <button type="button" className="btn-primary" onClick={() => onSelect(suggest.data.picks.map((p) => p.id))}>
              {t('cook.selectThese')}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
