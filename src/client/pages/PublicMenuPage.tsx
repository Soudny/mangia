import { useMutation, useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router';
import { guestOrderSchema, type MenuDish, type PublicMenu } from '../../shared/menus';
import { browserLang, I18nProvider, useT } from '../i18n/i18n';
import { api, ApiError } from '../lib/api';
import { validate } from '../lib/forms';

/** The guest menu: no login, mobile-first, follows the guest's browser language. */
export function PublicMenuPage() {
  return (
    <I18nProvider fixed={browserLang()}>
      <GuestMenu />
    </I18nProvider>
  );
}

function GuestMenu() {
  const t = useT();
  const { slug = '' } = useParams();
  const menu = useQuery({
    queryKey: ['public-menu', slug],
    queryFn: () => api.get<PublicMenu>(`/public/menus/${encodeURIComponent(slug)}`),
    retry: false,
  });
  const [picked, setPicked] = useState<number[]>([]);
  const [reviewing, setReviewing] = useState(false);
  const [thanks, setThanks] = useState<string | null>(null);

  if (menu.isPending) return <div className="min-h-dvh bg-bg" />;
  if (menu.isError) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-bg px-6 text-center text-ink-soft">
        <p>{t('guest.notAvailable')}</p>
      </main>
    );
  }

  const all = [...menu.data.sections.flatMap((s) => s.dishes), ...menu.data.unsectioned];
  const byId = new Map(all.map((d) => [d.id, d]));
  const toggle = (id: number) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  if (thanks) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-bg px-6 text-center">
        <div className="mb-4 text-5xl text-accent">✓</div>
        <h1 className="text-2xl font-semibold">{t('guest.thanks', { name: thanks })}</h1>
        <p className="mt-2 text-ink-soft">{t('guest.thanksBody')}</p>
        <button type="button" className="btn-secondary mt-8" onClick={() => (setThanks(null), setPicked([]))}>
          {t('guest.another')}
        </button>
      </main>
    );
  }

  return (
    <div className="min-h-dvh bg-bg pb-28">
      <header className="mx-auto max-w-lg px-6 pb-6 pt-12 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">{menu.data.name}</h1>
        <div className="mx-auto my-4 h-px w-16 bg-accent/60" />
        {menu.data.description && <p className="text-ink-soft">{menu.data.description}</p>}
        <p className="mt-3 text-xs uppercase tracking-[0.2em] text-ink-soft">{t('guest.chooseHint')}</p>
      </header>

      <main className="mx-auto max-w-lg px-4">
        {menu.data.sections.map((s) => (
          <section key={s.name} className="mb-8">
            <h2 className="mb-2 text-center text-xs font-semibold uppercase tracking-[0.25em] text-accent">{s.name}</h2>
            <DishList dishes={s.dishes} picked={picked} onToggle={toggle} />
          </section>
        ))}
        {menu.data.unsectioned.length > 0 && (
          <section className="mb-8">
            <DishList dishes={menu.data.unsectioned} picked={picked} onToggle={toggle} />
          </section>
        )}
      </main>

      {picked.length > 0 && !reviewing && (
        <div className="fixed inset-x-0 bottom-0 border-t border-line bg-surface/95 px-4 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3 backdrop-blur">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <span className="text-sm text-ink-soft">{t('guest.selected', { count: picked.length })}</span>
            <button type="button" className="btn-primary px-6 py-3 text-base" onClick={() => setReviewing(true)}>
              {t('guest.order')}
            </button>
          </div>
        </div>
      )}

      {reviewing && (
        <OrderSheet
          slug={slug}
          dishes={picked.map((id) => byId.get(id)).filter((d): d is MenuDish => Boolean(d))}
          onRemove={(id) => setPicked((p) => p.filter((x) => x !== id))}
          onClose={() => setReviewing(false)}
          onSent={(name) => {
            setReviewing(false);
            setThanks(name);
          }}
        />
      )}
    </div>
  );
}

function DishList({ dishes, picked, onToggle }: { dishes: MenuDish[]; picked: number[]; onToggle: (id: number) => void }) {
  return (
    <ul className="divide-y divide-line/70">
      {dishes.map((d) => {
        const on = picked.includes(d.id);
        return (
          <li key={d.id}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(d.id)}
              className={`flex w-full items-start gap-4 rounded-xl px-3 py-4 text-left transition-colors ${on ? 'bg-accent-soft' : 'active:bg-surface-2'}`}
            >
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-medium">{d.name}</span>
                {d.description && <span className="mt-0.5 block text-sm leading-relaxed text-ink-soft">{d.description}</span>}
              </span>
              <span
                className={`mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-sm ${
                  on ? 'border-accent bg-accent text-accent-ink' : 'border-line'
                }`}
                aria-hidden="true"
              >
                {on ? '✓' : ''}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function OrderSheet({
  slug,
  dishes,
  onRemove,
  onClose,
  onSent,
}: {
  slug: string;
  dishes: MenuDish[];
  onRemove: (id: number) => void;
  onClose: () => void;
  onSent: (name: string) => void;
}) {
  const t = useT();
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem('mangia.guestName') ?? '';
    } catch {
      return '';
    }
  });
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const send = useMutation({
    mutationFn: (body: unknown) => api.post<{ ok: true }>(`/public/menus/${encodeURIComponent(slug)}/orders`, body),
  });

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = validate(guestOrderSchema, { guestName: name, note, dishIds: dishes.map((d) => d.id) });
    if (result.errors) return setError(t('guest.nameRequired'));
    setError(null);
    try {
      await send.mutateAsync(result.data);
      try {
        localStorage.setItem('mangia.guestName', result.data.guestName);
      } catch {
        /* ignore */
      }
      onSent(result.data.guestName);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 429 ? t('guest.tooMany') : t('guest.failed'));
    }
  }

  if (dishes.length === 0) {
    onClose();
    return null;
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 sm:items-center" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-2xl bg-surface px-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-5 sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t('guest.review')}</h2>
          <button type="button" className="btn-ghost px-2 py-1" onClick={onClose} aria-label={t('common.close')}>
            ✕
          </button>
        </div>
        <ul className="mb-4 space-y-1">
          {dishes.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-2">
              <span>{d.name}</span>
              <button type="button" className="text-sm text-ink-soft underline" onClick={() => onRemove(d.id)}>
                {t('guest.remove')}
              </button>
            </li>
          ))}
        </ul>
        <div className="space-y-3">
          <div>
            <label className="label" htmlFor="guest-name">
              {t('guest.yourName')}
            </label>
            <input id="guest-name" className="input py-3 text-base" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="guest-note">
              {t('guest.note')} <span className="font-normal text-ink-soft">({t('common.optional')})</span>
            </label>
            <textarea id="guest-note" className="input text-base" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <button type="submit" className="btn-primary w-full py-3 text-base" disabled={send.isPending}>
            {send.isPending ? t('guest.sending') : t('guest.send')}
          </button>
        </div>
      </form>
    </div>
  );
}
