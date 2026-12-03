import { Course } from '@mangia/contracts/cookbook';

/** A course select's value as a course, or null for "not set". */
export const toCourse = (value: unknown): Course | null => {
  const parsed = Course.safeParse(value);
  return parsed.success ? parsed.data : null;
};
