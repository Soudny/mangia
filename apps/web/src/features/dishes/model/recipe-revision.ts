import { newDraftKey } from '@/shared/drafts/new-draft-key';
import type { NamedRef } from '@mangia/contracts/cookbook';
import { durationText, type RevisionItem, type RevisionLine, type RevisionRecipe } from '@mangia/contracts/dishes';
import type { DraftLine, NewItem } from './draft-lines';
import { quantityText, toQuantity } from './quantity';
import { toMakeAhead, toServings, type VersionMeta } from './version-changes';

type Named = { ref: NamedRef | null; newItem?: NewItem };

/** What a line or option names, or nothing while the cook has not picked it. */
const itemsOf = ({ ref, newItem }: Named): RevisionItem[] => {
  if (ref) return [{ ref: { type: ref.type, id: ref.id }, name: ref.name, isStaple: false }];
  return newItem ? [{ ref: null, ...newItem }] : [];
};

const toRevisionLines = (line: DraftLine): RevisionLine[] => {
  const extras = { quantity: toQuantity(line.quantity), unit: line.unit || null, note: line.note || null };
  if (line.kind === 'item') return itemsOf(line).map((item) => ({ kind: 'item', item, ...extras }));
  const options = line.options.flatMap((option) => itemsOf(option).map((item) => ({ item, tier: option.tier, note: option.note || null })));
  return [{ kind: 'slot', slotName: line.slotName, ...extras, options }];
};

/** The recipe as it is being edited, to be revised; lines without an ingredient yet are left out. */
export const toRevisionRecipe = (meta: VersionMeta, lines: readonly DraftLine[]): RevisionRecipe => ({
  servings: toServings(meta.servings),
  makeAheadMinutes: toMakeAhead(meta.makeAhead) ?? null,
  instructions: meta.instructions,
  lines: lines.flatMap(toRevisionLines),
});

const toNamed = ({ ref, name, isStaple }: RevisionItem): Named =>
  ref ? { ref: { ...ref, name } } : { ref: null, newItem: { name, isStaple } };

export const revisedLines = (recipe: RevisionRecipe): DraftLine[] =>
  recipe.lines.map((line): DraftLine => {
    const extras = { key: newDraftKey(), quantity: quantityText(line.quantity), unit: line.unit ?? '', note: line.note ?? '' };
    if (line.kind === 'item') return { kind: 'item', ...extras, ...toNamed(line.item) };
    const options = line.options.map((option) => ({
      key: newDraftKey(),
      ...toNamed(option.item),
      tier: option.tier,
      note: option.note ?? '',
    }));
    return { kind: 'slot', slotName: line.slotName, ...extras, options };
  });

/** The version's fields with the revised recipe's; its name and status stay. */
export const revisedMeta = (meta: VersionMeta, recipe: RevisionRecipe): VersionMeta => ({
  ...meta,
  servings: quantityText(recipe.servings),
  makeAhead: recipe.makeAheadMinutes === null ? '' : durationText(recipe.makeAheadMinutes),
  instructions: recipe.instructions,
});
