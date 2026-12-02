import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { CookLogDetails } from '@mangia/contracts/lab';
import { CookSelect } from '../components/cook-select';
import { CriteriaFields } from '../components/criteria-fields';
import { WinnerFields } from '../components/winner-fields';
import { useMatchupForm } from '../hooks/use-matchup-form';

type Props = { cookLogs: readonly CookLogDetails[] };

export function MatchupPanel({ cookLogs }: Props) {
  const t = useT();
  const form = useMatchupForm(cookLogs);
  return (
    <form
      onSubmit={(event) => {
        void form.submit(event);
      }}
      className="card space-y-4 p-4"
    >
      {form.hasInvalidInput ? <Alert>{t('lab.needTwo')}</Alert> : null}
      <ErrorAlert error={form.error} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <CookSelect id="m-a" label={t('lab.cookA')} cookLogs={cookLogs} field={form.register('cookLogAId', { valueAsNumber: true })} />
        <CookSelect id="m-b" label={t('lab.cookB')} cookLogs={cookLogs} field={form.register('cookLogBId', { valueAsNumber: true })} />
      </div>
      <WinnerFields winner={form.winner} field={form.register('winner')} />
      <CriteriaFields field={form.register('criteria')} />
      <div>
        <label className="label" htmlFor="m-notes">
          {t('lab.notes')}
        </label>
        <textarea id="m-notes" className="input" rows={2} {...form.register('notes')} />
      </div>
      <button type="submit" className="btn-primary" disabled={!form.canSubmit}>
        {t('lab.saveMatchup')}
      </button>
    </form>
  );
}
