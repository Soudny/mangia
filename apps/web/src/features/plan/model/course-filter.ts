import { COURSES, groupByCourse, type Course } from '@mangia/contracts/cookbook';

/** Show every course, only dishes without one, or one course. */
export type CourseFilter = 'all' | 'other' | Course;

type WithCourse = { course: Course | null };

/** The filters worth offering: the courses the dishes have, in menu order, then "other" when some have none. */
export function courseFilters(dishes: readonly WithCourse[]): CourseFilter[] {
  const present = new Set(dishes.map((dish) => dish.course));
  const courses = COURSES.filter((course) => present.has(course));
  return ['all', ...courses, ...(present.has(null) ? ['other' as const] : [])];
}

export function byCourse<T extends WithCourse>(dishes: readonly T[], filter: CourseFilter) {
  const shown = filter === 'all' ? dishes : dishes.filter((dish) => dish.course === (filter === 'other' ? null : filter));
  return groupByCourse(shown);
}
