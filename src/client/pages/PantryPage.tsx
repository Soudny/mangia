import { useEffect, useMemo, useState } from 'react';
import { useDishes, useIngredients } from '../features/cookbook/api';
import { usePantry, useSavePantry } from '../features/plan/api';
import { useT } from '../i18n/i18n';
import { errorMessage } from '../lib/errors';
import { Alert, EmptyState, PageHeader, Spinner } from '../ui/Field';

export function PantryPage() {
  const t = useT();
  const ingredients = useIngredients();
  const components = useDishes('component');
  const pantry = usePantry();
  const save = useSavePantry();
  const [ings, setIngs] = useState<Set<number>>(new Set());
  const [comps, setComps] = useState<Set<number>>(new Set());
  const [dirty, setDirty] = useState(false);
  const [filter, setFilter] = useState('');
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    if (pantry.data && !dirty) {
      setIngs(new Set(pantry.data.ingredientIds));
      setComps(new Set(pantry.data.componentIds));
    }
  }, [pantry.data, dirty]);

  const needle = filter.trim().toLowerCase();
  const groups = useMemo(() => {
    const map = new Map<string, NonNullable<typeof ingredients.data>>();
    for (const i of ingredients.data ?? []) {
      if (i.isStaple || (needle && !i.name.toLowerCase().includes(needle))) continue;
      const key = i.category?.trim() || '';
      map.set(key, [...(map.get(key) ?? []), i]);
    }
    return [...map.entries()].sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)));
  }, [ingredients.data, needle]);

  if (ingredients.isPending || pantry.isPending || components.isPending) return <Spinner label={t('common.loading')} />;
  if (ingredients.isError || pantry.isError || components.isError) return <Alert>{t('common.somethingWrong')}</Alert>;

  const toggle = (set: Set<number>, setter: (s: Set<number>) => void, id: number) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setter(next);
    setDirty(true);
    setMessage(null);
  };
  const staples = ingredients.data.filter((i) => i.isStaple);

  async function submit() {
    try {
      await save.mutateAsync({ ingredientIds: [...ings], componentIds: [...comps] });
      setDirty(false);
      setMessage({ kind: 'success', text: t('pantry.saved') });
    } catch (err) {
      setMessage({ kind: 'error', text: errorMessage(err, t('common.somethingWrong')) });
    }
  }

  const box = (checked: boolean, onChange: () => void, label: string, key: number) => (
    <label key={key} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${checked ? 'border-accent bg-accent-soft' : 'border-line bg-surface'}`}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="truncate">{label}</span>
    </label>
  );

  return (
    <div className="max-w-4xl">
      <PageHeader title={t('pantry.title')} />
      <p className="mb-4 text-ink-soft">{t('pantry.help')}</p>
      {message && (
        <div className="mb-4">
          <Alert kind={message.kind}>{message.text}</Alert>
        </div>
      )}
      {ingredients.data.length === 0 ? (
        <EmptyState>{t('pantry.empty')}</EmptyState>
      ) : (
        <div className="space-y-6">
          <input type="search" className="input max-w-xs" placeholder={t('pantry.filter')} value={filter} onChange={(e) => setFilter(e.target.value)} />
          {groups.map(([category, list]) => (
            <section key={category}>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-soft">{category || t('pantry.uncategorized')}</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {list.map((i) => box(ings.has(i.id), () => toggle(ings, setIngs, i.id), i.name, i.id))}
              </div>
            </section>
          ))}
          {components.data.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">{t('pantry.components')}</h2>
              <p className="mb-2 text-xs text-ink-soft">{t('pantry.componentsHelp')}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {components.data.map((c) => box(comps.has(c.id), () => toggle(comps, setComps, c.id), c.name, c.id))}
              </div>
            </section>
          )}
          {staples.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-soft">{t('pantry.staples')}</h2>
              <div className="flex flex-wrap gap-1.5">
                {staples.map((s) => (
                  <span key={s.id} className="chip">
                    {s.name}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
      <div className="sticky bottom-0 mt-6 flex items-center gap-3 border-t border-line bg-bg py-3">
        <button type="button" className="btn-primary" disabled={!dirty || save.isPending} onClick={submit}>
          {save.isPending ? t('common.saving') : t('common.save')}
        </button>
        <span className="text-sm text-ink-soft">{t('pantry.count', { count: ings.size + comps.size })}</span>
        {dirty && <span className="text-sm text-ink-soft">· {t('pantry.unsaved')}</span>}
      </div>
    </div>
  );
}
