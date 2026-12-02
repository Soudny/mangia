import { useT } from '@/shared/i18n/use-i18n';
import type { ChoiceRecords } from '@mangia/contracts/lab';
import { AddLineButtons } from '../components/add-line-buttons';
import { emptyItem, emptySlot, type DraftLine } from '../model/draft-lines';
import { moveAt, removeAt, replaceAt } from '../model/list-edits';
import { LineEditor } from './line-editor';

type Props = {
  lines: DraftLine[];
  onChange: (lines: DraftLine[]) => void;
  excludeComponentId?: number;
  records?: ChoiceRecords[];
};

export function LinesEditor({ lines, onChange, excludeComponentId, records }: Props) {
  const t = useT();
  return (
    <div className="space-y-2">
      {lines.length === 0 ? <p className="text-sm text-muted">{t('versions.noLines')}</p> : null}
      {lines.map((line, index) => (
        <LineEditor
          key={line.key}
          line={line}
          isFirst={index === 0}
          isLast={index === lines.length - 1}
          excludeComponentId={excludeComponentId}
          records={records}
          onChange={(next) => {
            onChange(replaceAt(lines, index, next));
          }}
          onMove={(by) => {
            onChange(moveAt(lines, index, by));
          }}
          onRemove={() => {
            onChange(removeAt(lines, index));
          }}
        />
      ))}
      <AddLineButtons
        onAddItem={() => {
          onChange([...lines, emptyItem()]);
        }}
        onAddChoice={() => {
          onChange([...lines, emptySlot()]);
        }}
      />
    </div>
  );
}
