import { useT } from '@/shared/i18n/use-i18n';
import type { ChoiceRecords } from '@mangia/contracts/lab';

type Props = { records: ChoiceRecords[] };

export function RecordsTable({ records }: Props) {
  const t = useT();
  if (records.length === 0) return <p className="text-sm text-muted">{t('lab.noRecords')}</p>;
  return (
    <div className="space-y-4">
      {records.map((record) => (
        <div key={record.slotName} className="overflow-x-auto">
          <h3 className="mb-1 text-sm font-semibold">{record.slotName}</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 font-normal">{t('lab.option')}</th>
                <th className="w-12 py-1 text-right font-normal" title={t('lab.recordTitle', { wins: '', losses: '', draws: '' })}>
                  {t('lab.wins')}
                </th>
                <th className="w-12 py-1 text-right font-normal">{t('lab.losses')}</th>
                <th className="w-12 py-1 text-right font-normal">{t('lab.draws')}</th>
              </tr>
            </thead>
            <tbody>
              {record.options.map((option) => (
                <tr key={`${option.ref.type}:${String(option.ref.id)}`} className="border-t border-line">
                  <td className="py-1.5">{option.ref.name}</td>
                  <td className="num py-1.5 text-right text-base">{option.wins}</td>
                  <td className="num py-1.5 text-right text-base">{option.losses}</td>
                  <td className="num py-1.5 text-right text-base">{option.draws}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
