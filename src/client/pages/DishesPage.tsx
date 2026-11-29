import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { dishInputSchema, type DishKind } from '../../shared/cookbook';
import { useDishes, useDishMutations } from '../features/cookbook/api';
import { useT } from '../i18n/i18n';
import { errorMessage } from '../lib/errors';
import { validate } from '../lib/forms';
import { Alert, EmptyState, PageHeader, Spinner } from '../ui/Field';

export function DishesPage() {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const kind: DishKind = params.get('kind') === 'component' ? 'component' : 'dish';
  const list = useDishes(kind);

  return (
    <div>
      <PageHeader title={t('dishes.title')} />
      <div className="mb-4 inline-flex rounded-lg border border-line bg-surface p-1" role="tablist">
        {(['dish', 'component'] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={kind === k}
            className={`rounded-md px-3 py-1.5 text-sm ${kind === k ? 'bg-accent text-accent-ink' : 'text-ink-soft hover:text-ink'}`}
            onClick={() => setParams(k === 'dish' ? {} : { kind: k })}
          >
            {t(k === 'dish' ? 'dishes.dishes' : 'dishes.components')}
          </button>
        ))}
      </div>
      {kind === 'component' && <p className="mb-4 text-sm text-ink-soft">{t('dishes.componentsHelp')}</p>}

      <NewDishForm kind={kind} />

      {list.isPending ? (
        <Spinner label={t('common.loading')} />
      ) : list.isError ? (
        <Alert>{t('common.somethingWrong')}</Alert>
      ) : list.data.length === 0 ? (
        <EmptyState>{t(kind === 'dish' ? 'dishes.emptyDishes' : 'dishes.emptyComponents')}</EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {list.data.map((d) => (
            <li key={d.id}>
              <Link to={`/dishes/${d.id}`} className="card block h-full p-4 transition-colors hover:border-accent">
                <div className="font-semibold">{d.name}</div>
                {d.description && <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{d.description}</p>}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="chip">{d.mainVersionName ? t('dishes.main', { name: d.mainVersionName }) : t('dishes.noMain')}</span>
                  <span className="chip">{d.versionCount === 1 ? t('dishes.oneVersion') : t('dishes.versions', { count: d.versionCount })}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function NewDishForm({ kind }: { kind: DishKind }) {
  const t = useT();
  const navigate = useNavigate();
  const { create } = useDishMutations();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({ name: '', description: '' });
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <button type="button" className="btn-primary mb-6" onClick={() => setOpen(true)}>
        {t(kind === 'dish' ? 'dishes.newDish' : 'dishes.newComponent')}
      </button>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = validate(dishInputSchema, { ...values, kind, versionName: t('dishes.firstVersion') });
    if (result.errors) return;
    setError(null);
    try {
      const { id } = await create.mutateAsync(result.data);
      navigate(`/dishes/${id}`);
    } catch (err) {
      setError(errorMessage(err, t('common.somethingWrong')));
    }
  }

  return (
    <form onSubmit={submit} className="card mb-6 space-y-3 p-4">
      {error && <Alert>{error}</Alert>}
      <div>
        <label className="label" htmlFor="dish-name">
          {t('dishes.name')}
        </label>
        <input id="dish-name" className="input" autoFocus value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
      </div>
      {kind === 'dish' && (
        <div>
          <label className="label" htmlFor="dish-desc">
            {t('dishes.description')} <span className="font-normal text-ink-soft">({t('dishes.descriptionHelp')})</span>
          </label>
          <textarea
            id="dish-desc"
            className="input"
            rows={2}
            value={values.description}
            onChange={(e) => setValues({ ...values, description: e.target.value })}
          />
        </div>
      )}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={!values.name.trim() || create.isPending}>
          {t('dishes.create')}
        </button>
        <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
          {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}
