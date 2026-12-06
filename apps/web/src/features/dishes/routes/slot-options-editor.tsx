import { useT } from '@/shared/i18n/use-i18n';
import { emptyOption, type DraftOption, type DraftSlotLine } from '../model/draft-lines';
import { removeAt, replaceAt } from '../model/list-edits';
import { SlotOptionRow } from './slot-option-row';

type Props = {
  line: DraftSlotLine;
  onChange: (options: DraftOption[]) => void;
  excludeComponentId: number | undefined;
};

export function SlotOptionsEditor({ line, onChange, excludeComponentId }: Props) {
  const t = useT();
  const { options } = line;
  return (
    <div className="mt-3 space-y-2 border-l-2 border-basil/40 pl-3">
      {options.map((option, index) => (
        <SlotOptionRow
          key={option.key}
          option={option}
          excludeComponentId={excludeComponentId}
          canRemove={options.length > 1}
          onChange={(next) => {
            onChange(replaceAt(options, index, next));
          }}
          onRemove={() => {
            onChange(removeAt(options, index));
          }}
        />
      ))}
      <button
        type="button"
        className="text-sm text-basil hover:underline"
        onClick={() => {
          onChange([...options, emptyOption('good')]);
        }}
      >
        + {t('versions.addOption')}
      </button>
    </div>
  );
}
