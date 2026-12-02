import type { OptionRecord } from '@mangia/contracts/lab';
import { useT } from '../i18n/use-i18n';

type Props = { record: OptionRecord | undefined };

export function RecordBadge({ record }: Props) {
  const t = useT();
  if (!record) return null;
  const params = { wins: record.wins, losses: record.losses, draws: record.draws };
  return (
    <span className="num rounded-sm border border-line px-1.5 text-sm text-muted" title={t('lab.recordTitle', params)}>
      {t('lab.record', params)}
    </span>
  );
}
