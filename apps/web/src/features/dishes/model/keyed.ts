/** Pairs each item with a React key made from its content, numbering repeats ("salt", "salt#2"). */
export function keyed<T>(items: readonly T[], contentKey: (item: T) => string): { key: string; item: T }[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const base = contentKey(item);
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return { key: count === 1 ? base : `${base}#${String(count)}`, item };
  });
}
