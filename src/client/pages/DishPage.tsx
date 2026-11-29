import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { VERSION_STATUSES, type DishDetail, type VersionDetail, type VersionStatus } from '../../shared/cookbook';
import { useDish, useDishMutations, useVersion, useVersionMutations } from '../features/cookbook/api';
import { fromDrafts, toDrafts, type DraftLine } from '../features/cookbook/drafts';
import { LinesEditor } from '../features/cookbook/LinesEditor';
import { useDishLab } from '../features/lab/api';
import { useT } from '../i18n/i18n';
import { errorMessage } from '../lib/errors';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Alert, Spinner } from '../ui/Field';

export function DishPage() {
  const t = useT();
  const { id } = useParams();
  const dishId = Number(id);
  const dish = useDish(dishId);
  const [params, setParams] = useSearchParams();

  if (dish.isPending) return <Spinner label={t('common.loading')} />;
  if (dish.isError) return <Alert>{errorMessage(dish.error, t('common.somethingWrong'))}</Alert>;

  const requested = Number(params.get('v'));
  const versionId = dish.data.versions.some((v) => v.id === requested) ? requested : (dish.data.mainVersionId ?? dish.data.versions[0]?.id ?? null);
  const selectVersion = (v: number) => setParams({ v: String(v) }, { replace: true });

  return (
    <div>
      <Link to={dish.data.kind === 'component' ? '/dishes?kind=component' : '/dishes'} className="text-sm text-ink-soft hover:text-ink">
        ← {t('dishes.title')}
      </Link>
      <DishHeader dish={dish.data} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[14rem_1fr]">
        <VersionList dish={dish.data} selected={versionId} onSelect={selectVersion} />
        {versionId !== null && <VersionEditor key={versionId} versionId={versionId} dish={dish.data} onSelect={selectVersion} />}
      </div>
    </div>
  );
}

function DishHeader({ dish }: { dish: DishDetail }) {
  const t = useT();
  const navigate = useNavigate();
  const { update, remove } = useDishMutations();
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState({ name: dish.name, description: dish.description ?? '' });
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setError(null);
    try {
      await update.mutateAsync({ id: dish.id, patch: { name: values.name, description: values.description } });
      setEditing(false);
    } catch (err) {
      setError(errorMessage(err, t('common.somethingWrong')));
    }
  };

  const del = async () => {
    setError(null);
    try {
      await remove.mutateAsync(dish.id);
      navigate(dish.kind === 'component' ? '/dishes?kind=component' : '/dishes', { replace: true });
    } catch (err) {
      setError(errorMessage(err, t('common.somethingWrong')));
    }
  };

  return (
    <div className="mt-3">
      {error && (
        <div className="mb-3">
          <Alert>{error}</Alert>
        </div>
      )}
      {editing ? (
        <div className="card space-y-3 p-4">
          <input className="input text-lg font-semibold" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} aria-label={t('dishes.name')} />
          <textarea
            className="input"
            rows={2}
            placeholder={t('dishes.description')}
            value={values.description}
            onChange={(e) => setValues({ ...values, description: e.target.value })}
            aria-label={t('dishes.description')}
          />
          <div className="flex gap-2">
            <button type="button" className="btn-primary" onClick={save} disabled={!values.name.trim()}>
              {t('common.save')}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>
              {t('common.cancel')}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{dish.name}</h1>
              <span className="chip">{t(dish.kind === 'dish' ? 'dishes.kindDish' : 'dishes.kindComponent')}</span>
            </div>
            {dish.description && <p className="mt-1 max-w-prose text-ink-soft">{dish.description}</p>}
            {dish.usedBy.length > 0 && (
              <p className="mt-2 text-sm text-ink-soft">
                {t('dishes.usedBy')}:{' '}
                {dish.usedBy.map((d, i) => (
                  <span key={d.id}>
                    {i > 0 && ', '}
                    <Link to={`/dishes/${d.id}`} className="text-accent hover:underline">
                      {d.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/lab/${dish.id}`} className="btn-secondary">
              {t('versions.lab')}
            </Link>
            <button type="button" className="btn-secondary" onClick={() => setEditing(true)}>
              {t('common.edit')}
            </button>
            <ConfirmButton onConfirm={del}>{t(dish.kind === 'dish' ? 'dishes.deleteDish' : 'dishes.deleteComponent')}</ConfirmButton>
          </div>
        </div>
      )}
    </div>
  );
}

export const statusClass: Record<VersionStatus, string> = {
  experimental: 'border-tag/60 text-ink',
  active: 'border-accent/50 text-accent',
  retired: 'border-line text-ink-soft line-through',
};

function VersionList({ dish, selected, onSelect }: { dish: DishDetail; selected: number | null; onSelect: (id: number) => void }) {
  const t = useT();
  return (
    <nav aria-label={t('versions.title')}>
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-soft">{t('versions.title')}</h2>
      <ul className="space-y-1">
        {dish.versions.map((v) => (
          <li key={v.id}>
            <button
              type="button"
              onClick={() => onSelect(v.id)}
              className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${
                v.id === selected ? 'border-accent bg-accent-soft' : 'border-transparent hover:bg-surface-2'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{v.name}</span>
                {v.isMain && <span className="shrink-0 text-xs font-semibold text-accent">★ {t('versions.main')}</span>}
              </div>
              <span className={`mt-1 inline-block rounded-full border px-1.5 text-[11px] ${statusClass[v.status]}`}>{t(`status.${v.status}`)}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-ink-soft">{t('versions.mainHelp')}</p>
    </nav>
  );
}

function VersionEditor({ versionId, dish, onSelect }: { versionId: number; dish: DishDetail; onSelect: (id: number) => void }) {
  const t = useT();
  const version = useVersion(versionId);
  if (version.isPending) return <Spinner label={t('common.loading')} />;
  if (version.isError) return <Alert>{errorMessage(version.error, t('common.somethingWrong'))}</Alert>;
  return <VersionForm version={version.data} dish={dish} onSelect={onSelect} />;
}

function VersionForm({ version, dish, onSelect }: { version: VersionDetail; dish: DishDetail; onSelect: (id: number) => void }) {
  const t = useT();
  const m = useVersionMutations();
  const lab = useDishLab(dish.id);
  const [meta, setMeta] = useState({
    name: version.name,
    status: version.status,
    servings: version.servings === null ? '' : String(version.servings),
    instructions: version.instructions,
  });
  const [lines, setLines] = useState<DraftLine[]>(() => toDrafts(version.lines));
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => setMessage(null), [version.id]);

  const edit = <K extends keyof typeof meta>(key: K, value: (typeof meta)[K]) => {
    setMeta((m) => ({ ...m, [key]: value }));
    setDirty(true);
  };

  const fail = (err: unknown) => setMessage({ kind: 'error', text: errorMessage(err, t('common.somethingWrong')) });

  async function save() {
    const converted = fromDrafts(lines);
    if ('problem' in converted) return setMessage({ kind: 'error', text: t(`versions.${converted.problem}`) });
    const servings = meta.servings.trim() === '' ? null : Number(meta.servings);
    try {
      await m.save.mutateAsync({
        id: version.id,
        patch: {
          name: meta.name.trim() || version.name,
          status: meta.status,
          instructions: meta.instructions,
          servings: servings && servings > 0 ? Math.round(servings) : null,
        },
        lines: converted.lines,
      });
      setDirty(false);
      setMessage({ kind: 'success', text: t('versions.saved') });
    } catch (err) {
      fail(err);
    }
  }

  async function variation() {
    try {
      const { id } = await m.variation.mutateAsync({ id: version.id, name: t('versions.variationName', { name: version.name }) });
      onSelect(id);
    } catch (err) {
      fail(err);
    }
  }

  return (
    <section className="min-w-0 space-y-6">
      {message && <Alert kind={message.kind}>{message.text}</Alert>}

      <div className="flex flex-wrap items-center gap-2">
        {!version.isMain && (
          <button type="button" className="btn-secondary" disabled={dirty} onClick={() => m.makeMain.mutateAsync(version.id).catch(fail)}>
            ★ {t('versions.makeMain')}
          </button>
        )}
        <button type="button" className="btn-secondary" disabled={dirty} onClick={variation}>
          {t('versions.variation')}
        </button>
        {!version.isMain && dish.versions.length > 1 && (
          <ConfirmButton
            onConfirm={() =>
              m.remove
                .mutateAsync(version.id)
                .then(() => onSelect(dish.mainVersionId ?? dish.versions[0]!.id))
                .catch(fail)
            }
          >
            {t('versions.deleteVersion')}
          </ConfirmButton>
        )}
      </div>

      <div className="card grid gap-4 p-4 sm:grid-cols-[1fr_10rem_7rem]">
        <div>
          <label className="label" htmlFor="v-name">
            {t('versions.name')}
          </label>
          <input id="v-name" className="input" value={meta.name} onChange={(e) => edit('name', e.target.value)} />
          {version.parentVersionName && <p className="mt-1 text-xs text-ink-soft">{t('versions.copiedFrom', { name: version.parentVersionName })}</p>}
        </div>
        <div>
          <label className="label" htmlFor="v-status">
            {t('versions.status')}
          </label>
          <select id="v-status" className="input" value={meta.status} onChange={(e) => edit('status', e.target.value as VersionStatus)}>
            {VERSION_STATUSES.map((s) => (
              <option key={s} value={s} disabled={version.isMain && s !== 'active'}>
                {t(`status.${s}`)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="v-servings">
            {t('versions.servings')}
          </label>
          <input id="v-servings" className="input" inputMode="numeric" value={meta.servings} onChange={(e) => edit('servings', e.target.value)} />
        </div>
      </div>

      <div>
        <h2 className="mb-2 font-semibold">{t('versions.ingredients')}</h2>
        <LinesEditor
          lines={lines}
          onChange={(next) => {
            setLines(next);
            setDirty(true);
          }}
          excludeComponentId={dish.kind === 'component' ? dish.id : undefined}
          records={lab.data?.records}
        />
      </div>

      <div>
        <label className="mb-2 block font-semibold" htmlFor="v-instructions">
          {t('versions.instructions')}
        </label>
        <textarea
          id="v-instructions"
          className="input min-h-40 font-[inherit] leading-relaxed"
          placeholder={t('versions.instructionsPlaceholder')}
          value={meta.instructions}
          onChange={(e) => edit('instructions', e.target.value)}
        />
      </div>

      <div className="sticky bottom-0 flex items-center gap-3 border-t border-line bg-bg py-3">
        <button type="button" className="btn-primary" disabled={!dirty || m.save.isPending} onClick={save}>
          {m.save.isPending ? t('common.saving') : t('common.save')}
        </button>
        {dirty && <span className="text-sm text-ink-soft">{t('versions.unsaved')}</span>}
      </div>
    </section>
  );
}
