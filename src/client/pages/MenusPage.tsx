import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { menuInputSchema } from '../../shared/menus';
import { useMenuMutations, useMenus } from '../features/menus/api';
import { useT } from '../i18n/i18n';
import { errorMessage } from '../lib/errors';
import { validate } from '../lib/forms';
import { Alert, EmptyState, PageHeader, Spinner } from '../ui/Field';

export function MenusPage() {
  const t = useT();
  const list = useMenus();
  const navigate = useNavigate();
  const { create } = useMenuMutations();
  const [values, setValues] = useState({ name: '', description: '' });
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = validate(menuInputSchema, values);
    if (result.errors) return;
    try {
      const { id } = await create.mutateAsync(result.data);
      navigate(`/menus/${id}`);
    } catch (err) {
      setError(errorMessage(err, t('common.somethingWrong')));
    }
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title={t('menus.title')}>
        {!open && (
          <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
            {t('menus.newMenu')}
          </button>
        )}
      </PageHeader>
      <p className="mb-6 text-ink-soft">{t('menus.intro')}</p>
      {open && (
        <form onSubmit={submit} className="card mb-6 space-y-3 p-4">
          {error && <Alert>{error}</Alert>}
          <div>
            <label className="label" htmlFor="menu-name">
              {t('menus.name')}
            </label>
            <input
              id="menu-name"
              className="input"
              autoFocus
              placeholder={t('menus.namePlaceholder')}
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.target.value })}
            />
          </div>
          <div>
            <label className="label" htmlFor="menu-note">
              {t('menus.note')}
            </label>
            <input
              id="menu-note"
              className="input"
              placeholder={t('menus.notePlaceholder')}
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary" disabled={!values.name.trim() || create.isPending}>
              {t('menus.create')}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}
      {list.isPending ? (
        <Spinner />
      ) : list.isError ? (
        <Alert>{t('common.somethingWrong')}</Alert>
      ) : list.data.length === 0 ? (
        <EmptyState>{t('menus.empty')}</EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {list.data.map((m) => (
            <li key={m.id}>
              <Link to={`/menus/${m.id}`} className="card block h-full p-4 hover:border-accent">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold">{m.name}</span>
                  <span className={`chip ${m.isPublic ? 'border-accent/50 text-accent' : ''}`}>{t(m.isPublic ? 'menus.visible' : 'menus.hidden')}</span>
                </div>
                {m.description && <p className="mt-1 text-sm text-ink-soft">{m.description}</p>}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="chip">{t('menus.dishes', { count: m.dishCount })}</span>
                  {m.newOrderCount > 0 && <span className="chip border-tag bg-tag/20 text-ink">{t('menus.newOrders', { count: m.newOrderCount })}</span>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
