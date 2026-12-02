import { newDraftKey } from '@/shared/drafts/new-draft-key';
import type { NamedRef, Tier } from '@mangia/contracts/cookbook';
import type { LineView } from '@mangia/contracts/dishes';

export type DraftOption = { key: string; ref: NamedRef | null; tier: Tier; note: string };

type DraftExtras = { key: string; quantity: string; unit: string; note: string };

export type DraftItemLine = DraftExtras & { kind: 'item'; ref: NamedRef | null };
export type DraftSlotLine = DraftExtras & { kind: 'slot'; slotName: string; options: DraftOption[] };
export type DraftLine = DraftItemLine | DraftSlotLine;

const toText = (value: number | string | null) => (value === null ? '' : String(value));

const extrasOf = (line: LineView): DraftExtras => ({
  key: newDraftKey(),
  quantity: toText(line.quantity),
  unit: toText(line.unit),
  note: toText(line.note),
});

export function toDrafts(lines: readonly LineView[]): DraftLine[] {
  return lines.map((line) =>
    line.kind === 'item'
      ? { ...extrasOf(line), kind: 'item', ref: line.ref }
      : {
          ...extrasOf(line),
          kind: 'slot',
          slotName: line.slotName,
          options: line.options.map((option) => ({ key: newDraftKey(), ref: option.ref, tier: option.tier, note: toText(option.note) })),
        },
  );
}

export const emptyItem = (): DraftItemLine => ({ key: newDraftKey(), kind: 'item', ref: null, quantity: '', unit: '', note: '' });

export const emptyOption = (tier: Tier = 'best'): DraftOption => ({ key: newDraftKey(), ref: null, tier, note: '' });

export const emptySlot = (): DraftLine => ({
  key: newDraftKey(),
  kind: 'slot',
  slotName: '',
  quantity: '',
  unit: '',
  note: '',
  options: [emptyOption('best'), emptyOption('good')],
});
