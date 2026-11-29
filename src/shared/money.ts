/**
 * Money is always integer euro cents.
 *
 * Parses a decimal price ("4.99", "4,99", "5", "1.295") into cents by reading
 * the digits of the string, never by floating-point arithmetic. Extra decimal
 * places are rounded half up. Numbers are accepted and converted to a string
 * first. Returns null for anything that isn't a non-negative price.
 */
export function parseCents(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  let text: string;
  if (typeof value === 'number') {
    if (!Number.isFinite(value) || value < 0) return null;
    // toFixed avoids exponent notation (1e-7); 6 places is far beyond cent precision.
    text = value.toFixed(6);
  } else {
    text = value.trim().replace(',', '.');
  }
  const match = /^(\d+)(?:\.(\d*))?$/.exec(text);
  if (!match) return null;
  const whole = match[1]!;
  const fraction = (match[2] ?? '').padEnd(3, '0');
  let cents = Number(whole) * 100 + Number(fraction.slice(0, 2));
  if (Number(fraction[2]) >= 5) cents += 1;
  return Number.isSafeInteger(cents) ? cents : null;
}

/** Cents as a plain decimal string ("4.99"), for inputs and logs. */
export function centsToDecimal(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}
