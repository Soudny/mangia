const GTIN_SHAPE = /^(\d{8}|\d{12,14})$/;
const ALL_ZEROS = /^0+$/;

export function isGtin(code: string): boolean {
  if (!GTIN_SHAPE.test(code) || ALL_ZEROS.test(code)) return false;
  const last = code.length - 1;
  let sum = 0;
  for (let index = 0; index < last; index++) sum += Number(code.charAt(index)) * ((last - index) % 2 === 1 ? 3 : 1);
  return (10 - (sum % 10)) % 10 === Number(code.charAt(last));
}
