import { useState, type FormEvent } from 'react';
import { ingredientInputSchema, type Ingredient } from '../../shared/cookbook';
import { productLabel } from '../../shared/prices';
import { useIngredientMutations, useIngredients } from '../features/cookbook/api';
import { ProductSearch } from '../features/prices/ProductSearch';
import { useT } from '../i18n/i18n';
import { errorMessage } from '../lib/errors';
import { validate } from '../lib/forms';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Alert, EmptyState, PageHeader, Spinner } from '../ui/Field';
import { Modal } from '../ui/Modal';

export function IngredientsPage() {
  const t = useT();
  const list = useIngredients();
  const [filter, setFilter] = useState('');
  const [linking, setLinking] = useState<Ingredient | null>(null);

  if (list.isPending) return <Spinner label={t('common.loading')} />;
  if (list.isError) return <Alert>{t('common.somethingWrong')}</Alert>;

  const needle = filter.trim().toLowerCase();
  const shown = needle
    ? list.data.filter((i) => `${i.name} ${i.category ?? ''} ${i.productLabel ?? ''}`.toLowerCase().includes(needle))
    : list.data;

  return (
    <div>
      <PageHeader title={t('ingredients.title')} />
      <AddIngredientForm />
      {list.data.length === 0 ? (
        <EmptyState>{t('ingredients.empty')}</EmptyState>
      ) : (
        <>
          <input
            type="search"
            className="input mb-3 max-w-xs"
            placeholder={t('ingredients.filter')}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <ul className="card divide-y divide-line">
            {shown.map((i) => (
              <IngredientRow key={i.id} ingredient={i} onLink={() => setLinking(i)} />
            ))}
          </ul>
        </>
      )}
      {linking && <LinkProductDialog ingredient={linking} onClose={() => setLinking(null)} />}
    </div>
  );
}

function AddIngredientForm() {
  const t = useT();
  const { create } = useIngredientMutations();
  const [values, setValues] = useState({ name: '', category: '', isStaple: false });
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = validate(ingredientInputSchema, values);
    if (result.errors) return;
    setError(null);
    try {
      await create.mutateAsync(result.data);
      setValues({ name: '', category: values.category, isStaple: false });
    } catch (err) {
      setError(errorMessage(err, t('common.somethingWrong')));
    }
  }

  return (
    <form onSubmit={submit} className="card mb-6 flex flex-wrap items-end gap-3 p-4">
      <div className="min-w-40 flex-1">
        <label className="label" htmlFor="ing-name">
          {t('ingredients.name')}
        </label>
        <input
          id="ing-name"
          className="input"
          placeholder={t('ingredients.namePlaceholder')}
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
        />
      </div>
      <div className="w-40">
        <label className="label" htmlFor="ing-cat">
          {t('ingredients.category')}
        </label>
        <input
          id="ing-cat"
          className="input"
          placeholder={t('ingredients.categoryPlaceholder')}
          value={values.category}
          onChange={(e) => setValues({ ...values, category: e.target.value })}
        />
      </div>
      <label className="flex items-center gap-2 pb-2 text-sm" title={t('ingredients.stapleHelp')}>
        <input type="checkbox" checked={values.isStaple} onChange={(e) => setValues({ ...values, isStaple: e.target.checked })} />
        {t('ingredients.staple')}
      </label>
      <button type="submit" className="btn-primary" disabled={!values.name.trim() || create.isPending}>
        {t('ingredients.add')}
      </button>
      {error && (
        <div className="w-full">
          <Alert>{error}</Alert>
        </div>
      )}
    </form>
  );
}

function IngredientRow({ ingredient: i, onLink }: { ingredient: Ingredient; onLink: () => void }) {
  const t = useT();
  const { update, remove, unlink } = useIngredientMutations();
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState({ name: i.name, category: i.category ?? '' });
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try {
      await fn();
      return true;
    } catch (err) {
      setError(errorMessage(err, t('common.somethingWrong')));
      return false;
    }
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    const result = validate(ingredientInputSchema.pick({ name: true, category: true }), values);
    if (result.errors) return;
    if (await run(() => update.mutateAsync({ id: i.id, patch: result.data }))) setEditing(false);
  }

  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {editing ? (
          <form onSubmit={save} className="flex flex-1 flex-wrap items-center gap-2">
            <input className="input max-w-56" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} aria-label={t('ingredients.name')} />
            <input
              className="input max-w-40"
              value={values.category}
              placeholder={t('ingredients.category')}
              onChange={(e) => setValues({ ...values, category: e.target.value })}
              aria-label={t('ingredients.category')}
            />
            <button type="submit" className="btn-primary">
              {t('common.save')}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>
              {t('common.cancel')}
            </button>
          </form>
        ) : (
          <div className="min-w-40 flex-1">
            <button type="button" className="text-left font-medium hover:text-accent" onClick={() => setEditing(true)}>
              {i.name}
            </button>
            <div className="mt-0.5 flex flex-wrap gap-1.5">
              {i.category && <span className="chip">{i.category}</span>}
              {i.usageCount > 0 && <span className="chip">{t('ingredients.usedIn', { count: i.usageCount })}</span>}
            </div>
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-ink-soft" title={t('ingredients.stapleHelp')}>
          <input
            type="checkbox"
            checked={i.isStaple}
            onChange={(e) => run(() => update.mutateAsync({ id: i.id, patch: { isStaple: e.target.checked } }))}
          />
          {t('ingredients.staple')}
        </label>

        <div className="flex min-w-52 flex-wrap items-center gap-2 text-sm">
          {i.productEan ? (
            <>
              <span className="max-w-56 truncate" title={`${i.productLabel} · ${i.productEan}`}>
                {i.productLabel}
              </span>
              <button type="button" className="text-accent hover:underline" onClick={onLink}>
                {t('ingredients.changeProduct')}
              </button>
              <button type="button" className="text-ink-soft hover:underline" onClick={() => run(() => unlink.mutateAsync(i.id))}>
                {t('ingredients.unlink')}
              </button>
            </>
          ) : (
            <button type="button" className="btn-secondary px-2.5 py-1" onClick={onLink}>
              {t('ingredients.linkProduct')}
            </button>
          )}
        </div>

        <ConfirmButton className="btn-ghost px-2 py-1 text-danger" onConfirm={() => run(() => remove.mutateAsync(i.id))}>
          {t('common.delete')}
        </ConfirmButton>
      </div>
      {error && (
        <div className="mt-2">
          <Alert>{error}</Alert>
        </div>
      )}
    </li>
  );
}

function LinkProductDialog({ ingredient, onClose }: { ingredient: Ingredient; onClose: () => void }) {
  const t = useT();
  const { link } = useIngredientMutations();
  const [error, setError] = useState<string | null>(null);
  return (
    <Modal title={t('ingredients.linkTitle', { name: ingredient.name })} onClose={onClose} wide>
      {error && (
        <div className="mb-3">
          <Alert>{error}</Alert>
        </div>
      )}
      <ProductSearch
        compact
        initialQuery={ingredient.name}
        pickLabel={t('ingredients.pick')}
        onPick={async (p) => {
          try {
            await link.mutateAsync({ id: ingredient.id, product: { ean: p.ean, label: productLabel(p).slice(0, 200) } });
            onClose();
          } catch (err) {
            setError(errorMessage(err, t('common.somethingWrong')));
          }
        }}
      />
    </Modal>
  );
}
