export const replaceAt = <T>(items: readonly T[], index: number, item: T): T[] =>
  items.map((current, at) => (at === index ? item : current));

export const removeAt = <T>(items: readonly T[], index: number): T[] => items.filter((_, at) => at !== index);

export function moveAt<T>(items: readonly T[], index: number, by: number): T[] {
  const item = items[index];
  if (item === undefined) return [...items];
  const rest = removeAt(items, index);
  return [...rest.slice(0, index + by), item, ...rest.slice(index + by)];
}
