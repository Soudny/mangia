import { useEffect, useState, type FormEvent } from 'react';
import { cookLogInputSchema } from '../../../shared/lab';
import { useT } from '../../i18n/i18n';
import { errorMessage } from '../../lib/errors';
import { todayIso } from '../../lib/format';
import { validate } from '../../lib/forms';
import { Alert, Spinner } from '../../ui/Field';
import { useDish, useDishes, useVersion } from '../cookbook/api';
import { useLabMutations } from './api';
import { StarInput } from './Stars';

/** Log a cook: dish, version, which option was used per choice, date, rating, notes. */
export function CookLogForm({ fixedDishId, onDone }: { fixedDishId?: number; onDone?: (dishId: number) => void }) {
  const t = useT();
  const dishes = useDishes();
  const [dishId, setDishId] = useState<number | null>(fixedDishId ?? null);
  const dish = useDish(dishId ?? 0);
  const [versionId, setVersionId] = useState<number | null>(null);
  const version = useVersion(versionId);
  const [cookedAt, setCookedAt] = useState(todayIso());
  const [rating, setRating] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const { logCook } = useLabMutations();

  useEffect(() => {
    if (dish.data && dishId) setVersionId(dish.data.mainVersionId ?? dish.data.versions[0]?.id ?? null);
  }, [dish.data, dishId]);

  // Default each choice to its best usable option.
  useEffect(() => {
    if (!version.data) return;
    const defaults: Record<string, string> = {};
    for (const l of version.data.lines) {
      if (l.kind !== 'slot') continue;
      const first = l.options.find((o) => o.tier !== 'no') ?? l.options[0];
      if (first) defaults[l.slotName] = `${first.ref.type}:${first.ref.id}`;
    }
    setChoices(defaults);
  }, [version.data]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!versionId || !dishId) return;
    const result = validate(cookLogInputSchema, {
      versionId,
      cookedAt,
      rating,
      notes,
      choices: Object.entries(choices)
        .filter(([, v]) => v)
        .map(([slotName, v]) => {
          const [type, id] = v.split(':');
          return { slotName, ref: { type, id: Number(id) } };
        }),
    });
    if (result.errors) return setMessage({ kind: 'error', text: t('common.somethingWrong') });
    try {
      await logCook.mutateAsync(result.data);
      setRating(null);
      setNotes('');
      setMessage({ kind: 'success', text: t('lab.logged') });
      onDone?.(dishId);
    } catch (err) {
      setMessage({ kind: 'error', text: errorMessage(err, t('common.somethingWrong')) });
    }
  }

  const slots = version.data?.lines.filter((l) => l.kind === 'slot') ?? [];

  return (
    <form onSubmit={submit} className="card space-y-4 p-4">
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      <div className="grid gap-3 sm:grid-cols-3">
        {!fixedDishId && (
          <div>
            <label className="label" htmlFor="log-dish">
              {t('lab.dish')}
            </label>
            <select
              id="log-dish"
              className="input"
              value={dishId ?? ''}
              onChange={(e) => {
                setDishId(e.target.value ? Number(e.target.value) : null);
                setVersionId(null);
              }}
            >
              <option value="">{t('lab.pickDish')}</option>
              {dishes.data?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {dish.data && (
          <div>
            <label className="label" htmlFor="log-version">
              {t('lab.version')}
            </label>
            <select id="log-version" className="input" value={versionId ?? ''} onChange={(e) => setVersionId(Number(e.target.value))}>
              {dish.data.versions.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                  {v.isMain ? ' ★' : ''}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="label" htmlFor="log-date">
            {t('lab.cookedAt')}
          </label>
          <input id="log-date" type="date" className="input" value={cookedAt} max={todayIso()} onChange={(e) => setCookedAt(e.target.value)} />
        </div>
      </div>

      {versionId && version.isPending && <Spinner />}
      {slots.length > 0 && (
        <fieldset>
          <legend className="label">{t('lab.choicesUsed')}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {slots.map(
              (l) =>
                l.kind === 'slot' && (
                  <div key={l.slotName}>
                    <label className="mb-1 block text-sm text-ink-soft" htmlFor={`choice-${l.slotName}`}>
                      {l.slotName}
                    </label>
                    <select
                      id={`choice-${l.slotName}`}
                      className="input"
                      value={choices[l.slotName] ?? ''}
                      onChange={(e) => setChoices({ ...choices, [l.slotName]: e.target.value })}
                    >
                      {l.options.map((o) => (
                        <option key={`${o.ref.type}:${o.ref.id}`} value={`${o.ref.type}:${o.ref.id}`}>
                          {o.ref.name} ({t(`tiers.${o.tier}`)})
                        </option>
                      ))}
                    </select>
                  </div>
                ),
            )}
          </div>
        </fieldset>
      )}

      <div>
        <span className="label">{t('lab.rating')}</span>
        <StarInput value={rating} onChange={setRating} />
      </div>
      <div>
        <label className="label" htmlFor="log-notes">
          {t('lab.notes')}
        </label>
        <textarea id="log-notes" className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <button type="submit" className="btn-primary" disabled={!versionId || logCook.isPending}>
        {t('lab.saveCook')}
      </button>
    </form>
  );
}
