import type { ChoiceRecords, OptionRecord } from '../../../shared/lab';
import { useT } from '../../i18n/i18n';

export function RecordBadge({ record }: { record: OptionRecord | undefined }) {
  const t = useT();
  if (!record) return null;
  const params = { wins: record.wins, losses: record.losses, draws: record.draws };
  return (
    <span className="num rounded border border-line px-1.5 text-sm text-ink-soft" title={t('lab.recordTitle', params)}>
      {t('lab.record', params)}
    </span>
  );
}

export function RecordsTable({ records }: { records: ChoiceRecords[] }) {
  const t = useT();
  if (records.length === 0) return <p className="text-sm text-ink-soft">{t('lab.noRecords')}</p>;
  return (
    <div className="space-y-4">
      {records.map((r) => (
        <div key={r.slotName} className="overflow-x-auto">
          <h3 className="mb-1 text-sm font-semibold">{r.slotName}</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-soft">
                <th className="py-1 font-normal">{t('lab.option')}</th>
                <th className="w-12 py-1 text-right font-normal" title={t('lab.recordTitle', { wins: '', losses: '', draws: '' })}>
                  {t('lab.wins')}
                </th>
                <th className="w-12 py-1 text-right font-normal">{t('lab.losses')}</th>
                <th className="w-12 py-1 text-right font-normal">{t('lab.draws')}</th>
              </tr>
            </thead>
            <tbody>
              {r.options.map((o) => (
                <tr key={`${o.ref.type}:${o.ref.id}`} className="border-t border-line">
                  <td className="py-1.5">{o.ref.name}</td>
                  <td className="num py-1.5 text-right text-base">{o.wins}</td>
                  <td className="num py-1.5 text-right text-base">{o.losses}</td>
                  <td className="num py-1.5 text-right text-base">{o.draws}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

/** Finds the record for an option in a choice (choice names match case-insensitively). */
export function findRecord(records: ChoiceRecords[] | undefined, slotName: string, ref: { type: string; id: number } | null) {
  if (!records || !ref) return undefined;
  const slot = records.find((r) => r.slotName.trim().toLowerCase() === slotName.trim().toLowerCase());
  return slot?.options.find((o) => o.ref.type === ref.type && o.ref.id === ref.id);
}
