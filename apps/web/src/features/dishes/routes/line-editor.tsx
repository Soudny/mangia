import { useT } from '@/shared/i18n/use-i18n';
import type { ChoiceRecords } from '@mangia/contracts/lab';
import { LineControls } from '../components/line-controls';
import { LineExtrasFields } from '../components/line-extras-fields';
import type { DraftLine } from '../model/draft-lines';
import { EitherWay } from './either-way';
import { RefPicker } from './ref-picker';
import { SlotOptionsEditor } from './slot-options-editor';

type Props = {
  line: DraftLine;
  isFirst: boolean;
  isLast: boolean;
  excludeComponentId: number | undefined;
  records: ChoiceRecords[] | undefined;
  onChange: (line: DraftLine) => void;
  onMove: (by: number) => void;
  onRemove: () => void;
};

export function LineEditor({ line, isFirst, isLast, excludeComponentId, records, onChange, onMove, onRemove }: Props) {
  const t = useT();
  return (
    <div className={`rounded-md border p-3 ${line.kind === 'slot' ? 'border-basil/40 bg-basil-soft/40' : 'border-line bg-surface'}`}>
      <div className="flex flex-wrap items-start gap-2">
        {line.kind === 'item' ? (
          <RefPicker
            value={line.ref}
            onChange={(ref) => {
              onChange({ ...line, ref });
            }}
            excludeComponentId={excludeComponentId}
            shouldAutoFocus={!line.ref}
          />
        ) : (
          <input
            className="input min-w-0 flex-1 font-semibold"
            placeholder={t('versions.choicePlaceholder')}
            aria-label={t('versions.choiceName')}
            value={line.slotName}
            onChange={(event) => {
              onChange({ ...line, slotName: event.target.value });
            }}
          />
        )}
        <LineExtrasFields
          extras={line}
          onChange={(extras) => {
            onChange({ ...line, ...extras });
          }}
        />
        <LineControls isFirst={isFirst} isLast={isLast} onMove={onMove} onRemove={onRemove} />
      </div>
      {line.kind === 'item' ? (
        <EitherWay
          value={line.ref}
          excludeComponentId={excludeComponentId}
          onChange={(ref) => {
            onChange({ ...line, ref });
          }}
        />
      ) : null}
      {line.kind === 'slot' ? (
        <SlotOptionsEditor
          line={line}
          onChange={(options) => {
            onChange({ ...line, options });
          }}
          excludeComponentId={excludeComponentId}
          records={records}
        />
      ) : null}
    </div>
  );
}
