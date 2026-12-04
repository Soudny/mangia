import { startAhead } from '@mangia/contracts/dishes';
import type { PlanTask } from '@mangia/contracts/plan';

/** The tasks of one day: `daysBefore` 0 is cook day. */
export type TimelineDay = { daysBefore: number; tasks: PlanTask[] };

/** How many days before cook day a task falls (see `startAhead`); 0 is cook day. */
export function daysBefore(minutesBefore: number): number {
  const ahead = startAhead(minutesBefore);
  return ahead?.kind === 'days' ? ahead.days : 0;
}

/** The timeline by day, earliest day first, keeping the tasks' order. */
export function timelineDays(tasks: readonly PlanTask[]): TimelineDay[] {
  const days: TimelineDay[] = [];
  for (const task of tasks) {
    const day = daysBefore(task.minutesBefore);
    const last = days.at(-1);
    if (last?.daysBefore === day) last.tasks.push(task);
    else days.push({ daysBefore: day, tasks: [task] });
  }
  return days;
}

export const doneCount = (tasks: readonly PlanTask[]): number => tasks.filter((task) => task.isDone).length;

/** A session's steps with React keys made from their text, numbering repeats. */
export function keyedSteps(steps: readonly string[]): { key: string; text: string }[] {
  const seen = new Map<string, number>();
  return steps.map((text) => {
    const count = (seen.get(text) ?? 0) + 1;
    seen.set(text, count);
    return { key: count === 1 ? text : `${text}#${String(count)}`, text };
  });
}
