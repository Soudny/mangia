import type { UseFormRegisterReturn } from 'react-hook-form';
import type { CookLogDetails } from '@mangia/contracts/lab';
import { cookName } from '../model/describe-matchup';

type Props = { id: string; label: string; cookLogs: readonly CookLogDetails[]; field: UseFormRegisterReturn };

const choiceSummary = (log: CookLogDetails) =>
  log.choices.length > 0 ? ` (${log.choices.map((choice) => choice.ref.name).join(', ')})` : '';

export function CookSelect({ id, label, cookLogs, field }: Props) {
  return (
    <div className="min-w-0 flex-1">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="input" {...field}>
        {cookLogs.map((log) => (
          <option key={log.id} value={log.id}>
            {cookName(log)}
            {choiceSummary(log)}
          </option>
        ))}
      </select>
    </div>
  );
}
