/** A picked id from a select, where the empty option means none. */
export function toOptionalId(value: unknown): number | null {
  if (typeof value === 'number') return value;
  return typeof value === 'string' && value !== '' ? Number(value) : null;
}
