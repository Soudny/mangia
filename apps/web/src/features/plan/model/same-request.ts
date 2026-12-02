export const isSameRequest = <T>(current: T | null, next: T): boolean =>
  current !== null && JSON.stringify(current) === JSON.stringify(next);
