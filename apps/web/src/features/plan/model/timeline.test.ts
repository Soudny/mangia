import { describe, expect, it } from 'vitest';
import type { PlanTask } from '@mangia/contracts/plan';
import { daysBefore, doneCount, timelineDays } from './timeline';

const task = (key: string, minutesBefore: number, isDone = false): PlanTask => ({
  key,
  kind: 'cook',
  minutesBefore,
  recipe: { id: 1, name: key, isComponent: false },
  forDishes: [],
  session: 1,
  sessionCount: 1,
  steps: [],
  waitAfterMinutes: 0,
  isDone,
});

describe('timeline', () => {
  it('takes the eight hours before serving as cook day and counts earlier days from there', () => {
    expect([0, 7 * 60, 8 * 60, 26 * 60, 32 * 60, 33 * 60, 56 * 60, 57 * 60].map(daysBefore)).toEqual([0, 0, 1, 1, 1, 2, 2, 3]);
  });

  it('groups tasks by day, earliest first, keeping their order', () => {
    const days = timelineDays([
      task('a', 60 * 60),
      task('b', 40 * 60),
      task('c', 26 * 60),
      task('d', 12 * 60),
      task('e', 60),
      task('f', 0),
    ]);
    expect(days.map((day) => [day.daysBefore, day.tasks.map((t) => t.key)])).toEqual([
      [3, ['a']],
      [2, ['b']],
      [1, ['c', 'd']],
      [0, ['e', 'f']],
    ]);
  });

  it('counts the ticked tasks', () => {
    expect(doneCount([task('a', 0, true), task('b', 0)])).toBe(1);
  });
});
