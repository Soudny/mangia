import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import type { MenuDetail } from '../../shared/menus';
import { useDishes } from '../features/cookbook/api';
import { newKey } from '../features/cookbook/drafts';
import { useMenu, useMenuMutations } from '../features/menus/api';
import { SharePanel } from '../features/menus/SharePanel';
import { useT } from '../i18n/i18n';
import { errorMessage } from '../lib/errors';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Alert, Spinner } from '../ui/Field';

interface DraftSection {
  key: string;
  id?: number;
  name: string;
  dishIds: number[];
}

/** Bucket index -1 is "not in a section". */
type Layout = { sections: DraftSection[]; unsectioned: number[] };

const toDraft = (menu: MenuDetail): Layout => ({
  sections: menu.sections.map((s) => ({ key: newKey(), id: s.id, name: s.name, dishIds: s.dishes.map((d) => d.id) })),
  unsectioned: menu.unsectioned.map((d) => d.id),
});

export function MenuPage() {
  const t = useT();
  const menuId = Number(useParams().id);
  const menu = useMenu(menuId);
  if (menu.isPending) return <Spinner label={t('common.loading')} />;
  if (menu.isError) return <Alert>{errorMessage(menu.error, t('common.somethingWrong'))}</Alert>;
  return <MenuEditor menu={menu.data} />;
}

function MenuEditor({ menu }: { menu: MenuDetail }) {
  const t = useT();
  const navigate = useNavigate();
  const dishes = useDishes('dish');
  const m = useMenuMutations();
  const [meta, setMeta] = useState({ name: menu.name, description: menu.description ?? '' });
  const [layout, setLayout] = useState<Layout>(() => toDraft(menu));
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    if (!dirty) {
      setLayout(toDraft(menu));
      setMeta({ name: menu.name, description: menu.description ?? '' });
    }
  }, [menu]);

  const names = useMemo(() => new Map((dishes.data ?? []).map((d) => [d.id, d.name])), [dishes.data]);
  const used = new Set([...layout.unsectioned, ...layout.sections.flatMap((s) => s.dishIds)]);
  const available = (dishes.data ?? []).filter((d) => !used.has(d.id));

  const change = (next: Layout) => {
    setLayout(next);
    setDirty(true);
    setMessage(null);
  };
  const getBucket = (b: number) => (b === -1 ? layout.unsectioned : layout.sections[b]!.dishIds);
  const setBucket = (l: Layout, b: number, ids: number[]): Layout =>
    b === -1 ? { ...l, unsectioned: ids } : { ...l, sections: l.sections.map((s, i) => (i === b ? { ...s, dishIds: ids } : s)) };

  const moveDish = (from: number, index: number, by: number) => {
    const ids = [...getBucket(from)];
    const [id] = ids.splice(index, 1);
    ids.splice(index + by, 0, id!);
    change(setBucket(layout, from, ids));
  };
  const moveToBucket = (from: number, dishId: number, to: number) => {
    let next = setBucket(layout, from, getBucket(from).filter((d) => d !== dishId));
    next = setBucket(next, to, [...(to === -1 ? next.unsectioned : next.sections[to]!.dishIds), dishId]);
    change(next);
  };
  const moveSection = (i: number, by: number) => {
    const sections = [...layout.sections];
    const [s] = sections.splice(i, 1);
    sections.splice(i + by, 0, s!);
    change({ ...layout, sections });
  };

  async function save() {
    setMessage(null);
    try {
      await m.update.mutateAsync({ id: menu.id, patch: { name: meta.name.trim() || menu.name, description: meta.description } });
      await m.layout.mutateAsync({
        id: menu.id,
        layout: {
          sections: layout.sections.map((s) => ({ id: s.id, name: s.name.trim() || '—', dishIds: s.dishIds })),
          unsectioned: layout.unsectioned,
        },
      });
      setDirty(false);
      setMessage({ kind: 'success', text: t('menus.saved') });
    } catch (err) {
      setMessage({ kind: 'error', text: errorMessage(err, t('common.somethingWrong')) });
    }
  }

  const bucket = (b: number, ids: number[]) => (
    <div className="space-y-1.5">
      {ids.length === 0 && <p className="px-1 text-sm text-ink-soft">{t('menus.noDishes')}</p>}
      {ids.map((dishId, i) => (
        <div key={dishId} className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2">
          <span className="min-w-0 flex-1 truncate">{names.get(dishId) ?? '…'}</span>
          <select
            className="input w-auto py-1 text-sm"
            value=""
            aria-label={t('menus.moveTo')}
            onChange={(e) => e.target.value !== '' && moveToBucket(b, dishId, Number(e.target.value))}
          >
            <option value="">{t('menus.moveTo')}</option>
            {layout.sections.map((s, si) => si !== b && <option key={s.key} value={si}>{s.name || '—'}</option>)}
            {b !== -1 && <option value={-1}>{t('menus.outsideSections')}</option>}
          </select>
          <button type="button" className="btn-ghost px-2 py-1" disabled={i === 0} onClick={() => moveDish(b, i, -1)} aria-label={t('versions.moveUp')}>
            ↑
          </button>
          <button type="button" className="btn-ghost px-2 py-1" disabled={i === ids.length - 1} onClick={() => moveDish(b, i, 1)} aria-label={t('versions.moveDown')}>
            ↓
          </button>
          <button
            type="button"
            className="btn-ghost px-2 py-1 text-danger"
            onClick={() => change(setBucket(layout, b, ids.filter((d) => d !== dishId)))}
            aria-label={t('common.remove')}
          >
            ✕
          </button>
        </div>
      ))}
      {available.length > 0 && (
        <select
          className="input text-sm text-ink-soft"
          value=""
          aria-label={t('menus.addDish')}
          onChange={(e) => e.target.value && change(setBucket(layout, b, [...ids, Number(e.target.value)]))}
        >
          <option value="">+ {t('menus.addDish')}</option>
          {available.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );

  return (
    <div>
      <Link to="/menus" className="text-sm text-ink-soft hover:text-ink">
        ← {t('menus.title')}
      </Link>
      <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          {message && <Alert kind={message.kind}>{message.text}</Alert>}
          <div className="card space-y-3 p-4">
            <input
              className="input text-lg font-semibold"
              aria-label={t('menus.name')}
              value={meta.name}
              onChange={(e) => (setMeta({ ...meta, name: e.target.value }), setDirty(true))}
            />
            <input
              className="input"
              aria-label={t('menus.note')}
              placeholder={t('menus.notePlaceholder')}
              value={meta.description}
              onChange={(e) => (setMeta({ ...meta, description: e.target.value }), setDirty(true))}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={menu.isPublic}
                onChange={(e) => m.update.mutate({ id: menu.id, patch: { isPublic: e.target.checked } })}
              />
              <span className="font-medium">{t('menus.visible')}</span>
              <span className="text-ink-soft">· {t('menus.visibleHelp')}</span>
            </label>
          </div>

          <section>
            <h2 className="mb-1 font-semibold">{t('menus.layout')}</h2>
            <p className="mb-3 text-xs text-ink-soft">{t('menus.onlyDishes')}</p>
            <div className="space-y-5">
              {layout.sections.map((s, i) => (
                <div key={s.key} className="rounded-xl border border-line bg-surface-2/50 p-3">
                  <div className="mb-2 flex items-center gap-2">
                    <input
                      className="input font-semibold"
                      placeholder={t('menus.sectionPlaceholder')}
                      aria-label={t('menus.sectionName')}
                      value={s.name}
                      onChange={(e) => change({ ...layout, sections: layout.sections.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })}
                    />
                    <button type="button" className="btn-ghost px-2 py-1" disabled={i === 0} onClick={() => moveSection(i, -1)} aria-label={t('versions.moveUp')}>
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn-ghost px-2 py-1"
                      disabled={i === layout.sections.length - 1}
                      onClick={() => moveSection(i, 1)}
                      aria-label={t('versions.moveDown')}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn-ghost px-2 py-1 text-danger"
                      aria-label={t('common.remove')}
                      onClick={() =>
                        change({ sections: layout.sections.filter((_, j) => j !== i), unsectioned: [...layout.unsectioned, ...s.dishIds] })
                      }
                    >
                      ✕
                    </button>
                  </div>
                  {bucket(i, s.dishIds)}
                </div>
              ))}
              <div className="rounded-xl border border-dashed border-line p-3">
                <h3 className="mb-2 text-sm font-semibold text-ink-soft">{t('menus.outsideSections')}</h3>
                {bucket(-1, layout.unsectioned)}
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => change({ ...layout, sections: [...layout.sections, { key: newKey(), name: '', dishIds: [] }] })}
              >
                + {t('menus.addSection')}
              </button>
            </div>
          </section>

          <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-line bg-bg py-3">
            <button type="button" className="btn-primary" disabled={!dirty || m.layout.isPending} onClick={save}>
              {m.layout.isPending ? t('common.saving') : t('menus.saveLayout')}
            </button>
            {dirty && <span className="text-sm text-ink-soft">{t('menus.unsaved')}</span>}
            <span className="flex-1" />
            <ConfirmButton onConfirm={() => m.remove.mutateAsync(menu.id).then(() => navigate('/menus', { replace: true }))}>
              {t('menus.deleteMenu')}
            </ConfirmButton>
          </div>
        </div>
        <aside>
          <SharePanel slug={menu.publicSlug} menuName={menu.name} isPublic={menu.isPublic} onNewLink={() => m.newLink.mutate(menu.id)} />
        </aside>
      </div>
    </div>
  );
}
