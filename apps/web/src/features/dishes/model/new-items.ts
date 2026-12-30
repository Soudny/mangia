import type { NamedRef } from '@mangia/contracts/cookbook';
import type { DraftLine, NewItem } from './draft-lines';

type Named = { ref: NamedRef | null; newItem?: NewItem };

const nameKey = (name: string) => name.trim().toLowerCase();

const namedIn = (line: DraftLine): Named[] => (line.kind === 'item' ? [line] : line.options);

/** The new ingredients the lines name, each once, to be created when the recipe is saved. */
export function newItemsIn(lines: readonly DraftLine[]): NewItem[] {
  const items = new Map<string, NewItem>();
  for (const { ref, newItem } of lines.flatMap(namedIn)) {
    if (!ref && newItem && !items.has(nameKey(newItem.name))) items.set(nameKey(newItem.name), newItem);
  }
  return [...items.values()];
}

/** The lines with a new ingredient pointing at what was created for it. */
export function withCreated(lines: readonly DraftLine[], name: string, ref: NamedRef): DraftLine[] {
  const fill = <T extends Named>(named: T): T =>
    !named.ref && named.newItem && nameKey(named.newItem.name) === nameKey(name) ? { ...named, ref, newItem: undefined } : named;
  return lines.map((line) => (line.kind === 'item' ? fill(line) : { ...line, options: line.options.map(fill) }));
}
