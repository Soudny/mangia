export function parseCents(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const text = toDecimalText(value);
  if (text === null) return null;
  const match = /^(\d+)(?:\.(\d*))?$/.exec(text);
  if (!match) return null;
  const whole = match[1] ?? '0';
  const fraction = (match[2] ?? '').padEnd(3, '0');
  const roundUp = Number(fraction[2]) >= 5 ? 1 : 0;
  const cents = Number(whole) * 100 + Number(fraction.slice(0, 2)) + roundUp;
  return Number.isSafeInteger(cents) ? cents : null;
}

function toDecimalText(value: string | number): string | null {
  if (typeof value === 'string') return value.trim().replace(',', '.');
  if (!Number.isFinite(value) || value < 0) return null;
  return value.toFixed(6);
}

export function centsToDecimal(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}
