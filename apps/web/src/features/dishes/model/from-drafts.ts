import type { NamedRef, Ref } from '@mangia/contracts/cookbook';
import type { LineInput } from '@mangia/contracts/dishes';
import type { DraftLine, DraftOption, DraftSlotLine } from './draft-lines';

export type DraftProblem = 'missingRef' | 'missingChoiceName';

type Conversion = { lines: LineInput[] } | { problem: DraftProblem };
type PickedOption = DraftOption & { ref: NamedRef };

const toQuantity = (text: string): number | null => {
  const quantity = Number(text.replace(',', '.'));
  return text.trim() === '' || !Number.isFinite(quantity) || quantity <= 0 ? null : quantity;
};

const toRef = (ref: NamedRef): Ref => ({ type: ref.type, id: ref.id });

const extrasOf = (line: DraftLine) => ({ quantity: toQuantity(line.quantity), unit: line.unit || null, note: line.note || null });

const hasRef = (option: DraftOption): option is PickedOption => option.ref !== null;

function slotToInput(line: DraftSlotLine): LineInput | DraftProblem {
  const options = line.options.filter(hasRef);
  if (!line.slotName.trim() || options.length === 0) return 'missingChoiceName';
  if (options.length !== line.options.length) return 'missingRef';
  return {
    kind: 'slot',
    slotName: line.slotName.trim(),
    ...extrasOf(line),
    options: options.map((option) => ({ ref: toRef(option.ref), tier: option.tier, note: option.note || null })),
  };
}

function lineToInput(line: DraftLine): LineInput | DraftProblem {
  if (line.kind === 'slot') return slotToInput(line);
  if (!line.ref) return 'missingRef';
  return { kind: 'item', ref: toRef(line.ref), ...extrasOf(line) };
}

export function fromDrafts(drafts: readonly DraftLine[]): Conversion {
  const lines: LineInput[] = [];
  for (const draft of drafts) {
    const converted = lineToInput(draft);
    if (typeof converted === 'string') return { problem: converted };
    lines.push(converted);
  }
  return { lines };
}
