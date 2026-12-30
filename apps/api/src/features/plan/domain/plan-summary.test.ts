import { describe, expect, it } from 'vitest';
import type { CookingPlanDetails, PlanTask } from '@mangia/contracts/plan';
import { toPlanSummary } from './plan-summary.js';

const HOUR = 60;

const task = (key: string, minutesBefore: number, isDone = false): PlanTask => ({
  key,
  kind: 'cook',
  minutesBefore,
  recipe: null,
  forDishes: [],
  session: 1,
  sessionCount: 1,
  steps: [],
  waitAfterMinutes: 0,
  isDone,
});

const dish = (name: string, portions: number) => ({
  id: 1,
  name,
  course: null,
  portions,
  versionId: null,
  versionName: null,
  servings: 4,
  leadMinutes: 0,
  aheadComponents: [],
});

const plan = (overrides: Partial<CookingPlanDetails>): CookingPlanDetails => ({
  id: 1,
  name: 'Sunday lunch',
  createdAt: '2026-12-01T10:00:00.000Z',
  isArchived: false,
  chains: [],
  dishes: [],
  items: [],
  timeline: [],
  choices: [],
  freezable: [],
  problems: [],
  ...overrides,
});

describe('toPlanSummary', () => {
  it('says who it feeds, over how many days, and how much is done', () => {
    const summary = toPlanSummary(
      plan({
        dishes: [dish('Pizza', 4), dish('Tiramisu', 6)],
        timeline: [task('shop', 30 * HOUR, true), task('dough', 26 * HOUR, true), task('bake', 1 * HOUR)],
      }),
    );

    expect(summary).toMatchObject({
      dishNames: ['Pizza', 'Tiramisu'],
      portions: { min: 4, max: 6 },
      dayCount: 2,
      taskCount: 3,
      doneCount: 2,
    });
  });

  it('is one day for a plan cooked all on the day', () => {
    expect(toPlanSummary(plan({ timeline: [task('cook', 2 * HOUR)] })).dayCount).toBe(1);
    expect(toPlanSummary(plan({})).dayCount).toBe(1);
  });
});
