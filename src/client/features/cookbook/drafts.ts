import type { LineInput, LineView, NamedRef, Tier } from '../../../shared/cookbook';

let counter = 0;
export const newKey = () => `k${++counter}`;

export interface DraftOption {
  key: string;
  ref: NamedRef | null;
  tier: Tier;
  note: string;
}

export type DraftLine =
  | { key: string; kind: 'item'; ref: NamedRef | null; quantity: string; unit: string; note: string }
  | { key: string; kind: 'slot'; slotName: string; quantity: string; unit: string; note: string; options: DraftOption[] };

const str = (v: number | string | null) => (v === null ? '' : String(v));

export function toDrafts(lines: LineView[]): DraftLine[] {
  return lines.map((l) =>
    l.kind === 'item'
      ? { key: newKey(), kind: 'item', ref: l.ref, quantity: str(l.quantity), unit: str(l.unit), note: str(l.note) }
      : {
          key: newKey(),
          kind: 'slot',
          slotName: l.slotName,
          quantity: str(l.quantity),
          unit: str(l.unit),
          note: str(l.note),
          options: l.options.map((o) => ({ key: newKey(), ref: o.ref, tier: o.tier, note: str(o.note) })),
        },
  );
}

export const emptyItem = (): DraftLine => ({ key: newKey(), kind: 'item', ref: null, quantity: '', unit: '', note: '' });
export const emptyOption = (tier: Tier = 'best'): DraftOption => ({ key: newKey(), ref: null, tier, note: '' });
export const emptySlot = (): DraftLine => ({
  key: newKey(),
  kind: 'slot',
  slotName: '',
  quantity: '',
  unit: '',
  note: '',
  options: [emptyOption('best'), emptyOption('good')],
});

const quantity = (v: string) => {
  const n = Number(v.replace(',', '.'));
  return v.trim() === '' || !Number.isFinite(n) || n <= 0 ? null : n;
};

export type DraftProblem = 'missingRef' | 'missingChoiceName';

/** Converts drafts to API input, or reports the first problem. */
export function fromDrafts(drafts: DraftLine[]): { lines: LineInput[] } | { problem: DraftProblem } {
  const lines: LineInput[] = [];
  for (const d of drafts) {
    if (d.kind === 'item') {
      if (!d.ref) return { problem: 'missingRef' };
      lines.push({ kind: 'item', ref: { type: d.ref.type, id: d.ref.id }, quantity: quantity(d.quantity), unit: d.unit || null, note: d.note || null });
    } else {
      const options = d.options.filter((o) => o.ref);
      if (!d.slotName.trim() || options.length === 0) return { problem: 'missingChoiceName' };
      if (options.length !== d.options.length) return { problem: 'missingRef' };
      lines.push({
        kind: 'slot',
        slotName: d.slotName.trim(),
        quantity: quantity(d.quantity),
        unit: d.unit || null,
        note: d.note || null,
        options: options.map((o) => ({ ref: { type: o.ref!.type, id: o.ref!.id }, tier: o.tier, note: o.note || null })),
      });
    }
  }
  return { lines };
}
