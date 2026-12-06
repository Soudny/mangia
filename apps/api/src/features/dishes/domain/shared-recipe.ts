import type { LineView } from '@mangia/contracts/dishes';

/** The components lines use, on their own or as a choice's option, each once, in the order they first appear. */
export function componentIdsOf(lines: readonly LineView[]): number[] {
  const refs = lines.flatMap((line) => (line.kind === 'item' ? [line.ref] : line.options.map((option) => option.ref)));
  return [...new Set(refs.filter((ref) => ref.type === 'component').map((ref) => ref.id))];
}

/** A dish name for the `count`th copy: the name itself first, then "Name (2)", "Name (3)"… */
export const numberedName = (name: string, count: number): string => (count <= 1 ? name : `${name} (${String(count)})`);

/** The first word of a cook's name, for "shared by"; null when there is none. */
export function firstName(name: string): string | null {
  const [first = ''] = name.trim().split(/\s+/, 1);
  return first === '' ? null : first;
}
