export function parseMenuId(value: string | null): number | undefined {
  return Number(value) || undefined;
}
