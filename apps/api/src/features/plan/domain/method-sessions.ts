import { splitWait } from '@mangia/contracts/dishes';
import { splitImages } from '@mangia/contracts/images';

/** Steps the cook does in one go, and how long to leave it afterwards (before the next session, or before use). */
export type MethodSession = { steps: string[]; waitAfterMinutes: number };

const NUMBERED = /^\s*(?:step\s*)?\d+[.)]\s*/i;

const toStep = (line: string) => {
  const { text, waitMinutes } = splitWait(splitImages(line.replace(NUMBERED, '')).text);
  return { text, waitMinutes };
};

/**
 * A method split where it waits: "mix, knead [wait 12h]" then "shape, bake" is two sessions. A method without waits
 * is one session, and so is an empty one (with no steps), as the recipe still has to be made.
 */
export function methodSessions(instructions: string): MethodSession[] {
  const sessions: MethodSession[] = [];
  let current: MethodSession = { steps: [], waitAfterMinutes: 0 };
  for (const line of instructions.split('\n')) {
    if (line.trim() === '') continue;
    const step = toStep(line);
    const previous = sessions.at(-1);
    if (step.text === '' && current.steps.length === 0 && previous) {
      // A wait on a line of its own lengthens the wait before it.
      previous.waitAfterMinutes += step.waitMinutes;
      continue;
    }
    if (step.text !== '') current.steps.push(step.text);
    if (step.waitMinutes > 0) {
      current.waitAfterMinutes += step.waitMinutes;
      sessions.push(current);
      current = { steps: [], waitAfterMinutes: 0 };
    }
  }
  if (current.steps.length > 0 || sessions.length === 0) sessions.push(current);
  return sessions;
}
