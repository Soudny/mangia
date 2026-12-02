import { useT } from '@/shared/i18n/use-i18n';
import { findRecord } from '@/shared/records/find-record';
import { RecordBadge } from '@/shared/records/record-badge';
import type { ChoiceRecords } from '@mangia/contracts/lab';
import { TierSelect } from '../components/tier-select';
import type { DraftOption } from '../model/draft-lines';
import { RefPicker } from './ref-picker';

type Props = {
  option: DraftOption;
  slotName: string;
  records: ChoiceRecords[] | undefined;
  excludeComponentId: number | undefined;
  canRemove: boolean;
  onChange: (option: DraftOption) => void;
  onRemove: () => void;
};

export function SlotOptionRow({ option, slotName, records, excludeComponentId, canRemove, onChange, onRemove }: Props) {
  const t = useT();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <RefPicker
        value={option.ref}
        onChange={(ref) => {
          onChange({ ...option, ref });
        }}
        excludeComponentId={excludeComponentId}
      />
      <TierSelect
        tier={option.tier}
        onChange={(tier) => {
          onChange({ ...option, tier });
        }}
      />
      <RecordBadge record={findRecord(records, slotName, option.ref)} />
      <input
        className="input w-full sm:w-40"
        placeholder={t('versions.note')}
        aria-label={t('versions.note')}
        value={option.note}
        onChange={(event) => {
          onChange({ ...option, note: event.target.value });
        }}
      />
      <button
        type="button"
        className="btn-ghost px-2 py-1 text-danger"
        disabled={!canRemove}
        onClick={onRemove}
        aria-label={t('common.remove')}
      >
        ✕
      </button>
    </div>
  );
}
