export const FOLD_FROM = 'čćđšžàáâäãåèéêëìíîïòóôöõùúûüýÿñ';
export const FOLD_TO = 'ccdszaaaaaaeeeeiiiiooooouuuuyyn';

export function searchNormalize(value: string): string {
  let normalized = '';
  for (const char of value.toLowerCase()) {
    const index = FOLD_FROM.indexOf(char);
    normalized += index === -1 ? char : (FOLD_TO[index] ?? char);
  }
  return normalized;
}
