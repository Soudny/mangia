import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { CRITERIA, matchupInputSchema, type CookLog, type Criterion, type Matchup, type Winner } from '../../shared/lab';
import { useDishLab, useLabMutations } from '../features/lab/api';
import { CookLogForm } from '../features/lab/CookLogForm';
import { CookLogItem } from '../features/lab/CookLogItem';
import { RecordsTable } from '../features/lab/RecordsTable';
import { useT } from '../i18n/i18n';
import { errorMessage } from '../lib/errors';
import { formatDate } from '../lib/format';
import { validate } from '../lib/forms';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Alert, EmptyState, Spinner } from '../ui/Field';

export function DishLabPage() {
  const t = useT();
  const dishId = Number(useParams().dishId);
  const lab = useDishLab(dishId);
  const { deleteCook, deleteMatchup } = useLabMutations();
  const [logging, setLogging] = useState(false);

  if (lab.isPending) return <Spinner label={t('common.loading')} />;
  if (lab.isError) return <Alert>{errorMessage(lab.error, t('common.somethingWrong'))}</Alert>;
  const { cookLogs, matchups, records } = lab.data;
  const byId = new Map(cookLogs.map((l) => [l.id, l]));

  return (
    <div className="max-w-4xl">
      <Link to={`/dishes/${dishId}`} className="text-sm text-ink-soft hover:text-ink">
        ← {lab.data.dishName}
      </Link>
      <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{t('lab.dishLab', { name: lab.data.dishName })}</h1>
        {!logging && (
          <button type="button" className="btn-primary" onClick={() => setLogging(true)}>
            {t('lab.logCook')}
          </button>
        )}
      </div>
      {logging && (
        <div className="mb-8">
          <CookLogForm fixedDishId={dishId} onDone={() => setLogging(false)} />
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 font-semibold">{t('lab.cooks')}</h2>
            {cookLogs.length === 0 ? (
              <EmptyState>{t('lab.noCooks')}</EmptyState>
            ) : (
              <ul className="card divide-y divide-line">
                {cookLogs.map((log) => (
                  <li key={log.id} className="px-4 py-3">
                    <CookLogItem
                      log={log}
                      actions={
                        <ConfirmButton className="btn-ghost px-2 py-1 text-sm text-danger" onConfirm={() => deleteCook.mutate(log.id)}>
                          {t('common.delete')}
                        </ConfirmButton>
                      }
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="mb-1 font-semibold">{t('lab.matchup')}</h2>
            <p className="mb-3 text-sm text-ink-soft">{t('lab.matchupHelp')}</p>
            {cookLogs.length < 2 ? <p className="text-sm text-ink-soft">{t('lab.needTwo')}</p> : <MatchupForm cookLogs={cookLogs} />}
          </section>

          <section>
            <h2 className="mb-3 font-semibold">{t('lab.matchups')}</h2>
            {matchups.length === 0 ? (
              <p className="text-sm text-ink-soft">{t('lab.noMatchups')}</p>
            ) : (
              <ul className="card divide-y divide-line">
                {matchups.map((m) => (
                  <MatchupItem key={m.id} matchup={m} a={byId.get(m.cookLogAId)} b={byId.get(m.cookLogBId)} onDelete={() => deleteMatchup.mutate(m.id)} />
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside>
          <h2 className="mb-1 font-semibold">{t('lab.records')}</h2>
          <p className="mb-3 text-xs text-ink-soft">{t('lab.recordsHelp')}</p>
          <div className="card p-4">
            <RecordsTable records={records} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function cookName(log: CookLog | undefined): string {
  return log ? `${formatDate(log.cookedAt)} · ${log.versionName}` : '?';
}

function MatchupItem({ matchup: m, a, b, onDelete }: { matchup: Matchup; a?: CookLog; b?: CookLog; onDelete: () => void }) {
  const t = useT();
  const text =
    m.winner === 'draw'
      ? t('lab.drew', { a: cookName(a), b: cookName(b) })
      : t('lab.beat', { winner: cookName(m.winner === 'a' ? a : b), loser: cookName(m.winner === 'a' ? b : a) });
  return (
    <li className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
      <div>
        <div className="text-sm font-medium">{text}</div>
        {m.criteria.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {m.criteria.map((c) => (
              <span key={c} className="chip">
                {t(`criteria.${c}`)}
              </span>
            ))}
          </div>
        )}
        {m.notes && <p className="mt-1 text-sm">{m.notes}</p>}
      </div>
      <ConfirmButton className="btn-ghost px-2 py-1 text-sm text-danger" onConfirm={onDelete}>
        {t('common.delete')}
      </ConfirmButton>
    </li>
  );
}

function MatchupForm({ cookLogs }: { cookLogs: CookLog[] }) {
  const t = useT();
  const { createMatchup } = useLabMutations();
  const [a, setA] = useState(cookLogs[1]!.id);
  const [b, setB] = useState(cookLogs[0]!.id);
  const [winner, setWinner] = useState<Winner>('a');
  const [criteria, setCriteria] = useState<Criterion[]>([]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = validate(matchupInputSchema, { cookLogAId: a, cookLogBId: b, winner, criteria, notes });
    if (result.errors) return setError(t('lab.needTwo'));
    setError(null);
    try {
      await createMatchup.mutateAsync(result.data);
      setCriteria([]);
      setNotes('');
    } catch (err) {
      setError(errorMessage(err, t('common.somethingWrong')));
    }
  }

  const select = (id: string, value: number, set: (v: number) => void, label: string) => (
    <div className="min-w-0 flex-1">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="input" value={value} onChange={(e) => set(Number(e.target.value))}>
        {cookLogs.map((l) => (
          <option key={l.id} value={l.id}>
            {cookName(l)}
            {l.choices.length ? ` (${l.choices.map((c) => c.ref.name).join(', ')})` : ''}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <form onSubmit={submit} className="card space-y-4 p-4">
      {error && <Alert>{error}</Alert>}
      <div className="flex flex-col gap-3 sm:flex-row">
        {select('m-a', a, setA, t('lab.cookA'))}
        {select('m-b', b, setB, t('lab.cookB'))}
      </div>
      <fieldset>
        <legend className="label">{t('lab.winner')}</legend>
        <div className="flex flex-wrap gap-2">
          {(['a', 'b', 'draw'] as const).map((w) => (
            <label key={w} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm ${winner === w ? 'border-accent bg-accent-soft' : 'border-line'}`}>
              <input type="radio" name="winner" className="sr-only" checked={winner === w} onChange={() => setWinner(w)} />
              {t(w === 'a' ? 'lab.winnerA' : w === 'b' ? 'lab.winnerB' : 'lab.draw')}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">{t('lab.criteria')}</legend>
        <div className="flex flex-wrap gap-3">
          {CRITERIA.map((c) => (
            <label key={c} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                checked={criteria.includes(c)}
                onChange={(e) => setCriteria(e.target.checked ? [...criteria, c] : criteria.filter((x) => x !== c))}
              />
              {t(`criteria.${c}`)}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor="m-notes">
          {t('lab.notes')}
        </label>
        <textarea id="m-notes" className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <button type="submit" className="btn-primary" disabled={a === b || createMatchup.isPending}>
        {t('lab.saveMatchup')}
      </button>
    </form>
  );
}
