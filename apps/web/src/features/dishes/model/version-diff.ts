import type { LineView } from '@mangia/contracts/dishes';
import { instructionSteps, type MethodStep } from './instruction-steps';

/** How a line or step of a variation stands against the version it was copied from. */
export type Change = 'same' | 'added' | 'changed' | 'removed';

/** An ingredient line of the variation; a changed one with the line the original had. */
export type LineDiff =
  { change: 'same'; line: LineView } | { change: 'added'; line: LineView } | { change: 'changed'; line: LineView; original: LineView };

/** The variation's lines in its order, and the original's lines it no longer has. */
export type IngredientsDiff = { lines: LineDiff[]; removed: LineView[] };

/** A step of either recipe, in method order: the original's removed steps sit where they were. */
export type StepDiff =
  | { change: 'same'; step: MethodStep }
  | { change: 'added'; step: MethodStep }
  | { change: 'changed'; step: MethodStep; original: MethodStep }
  | { change: 'removed'; original: MethodStep };

/**
 * The method compared step by step when both are numbered steps; otherwise as a whole, `isChanged` when it differs,
 * with the original's text to show.
 */
export type MethodDiff = { kind: 'steps'; steps: StepDiff[] } | { kind: 'text'; isChanged: boolean; original: string };

/** What a line uses: the same ingredient or component, or a choice of the same name, is the same line. */
const lineIdentity = (line: LineView): string =>
  line.kind === 'item' ? `${line.ref.type}:${String(line.ref.id)}` : `slot:${line.slotName.trim().toLowerCase()}`;

const sameText = (left: string | null, right: string | null) => (left ?? '').trim() === (right ?? '').trim();

type SlotOption = Extract<LineView, { kind: 'slot' }>['options'][number];

const sameOption = (left: SlotOption, right: SlotOption | undefined): boolean =>
  right?.ref.type === left.ref.type && right.ref.id === left.ref.id && right.tier === left.tier && sameText(left.note, right.note);

const sameLine = (left: LineView, right: LineView): boolean => {
  if (left.quantity !== right.quantity || !sameText(left.unit, right.unit) || !sameText(left.note, right.note)) return false;
  if (left.kind === 'item' || right.kind === 'item') return left.kind === right.kind;
  return left.options.length === right.options.length && left.options.every((option, index) => sameOption(option, right.options[index]));
};

/** Compares a variation's ingredients with the original's: added, changed (amount, note, options) or the same. */
export function diffIngredients(lines: readonly LineView[], original: readonly LineView[]): IngredientsDiff {
  const unmatched = new Map<string, LineView[]>();
  for (const line of original) unmatched.set(lineIdentity(line), [...(unmatched.get(lineIdentity(line)) ?? []), line]);
  const diffed = lines.map((line): LineDiff => {
    const candidates = unmatched.get(lineIdentity(line));
    const match = candidates?.shift();
    if (!match) return { change: 'added', line };
    return sameLine(line, match) ? { change: 'same', line } : { change: 'changed', line, original: match };
  });
  return { lines: diffed, removed: [...unmatched.values()].flat() };
}

const stepIdentity = (step: MethodStep) => `${step.text.replaceAll(/\s+/g, ' ').trim().toLowerCase()}|${String(step.waitMinutes)}`;

type Matches = (i: number, j: number) => boolean;

/** For each pair of positions, how many steps `left` and `right` have in common from there on. */
function commonLengths(leftCount: number, rightCount: number, matches: Matches): (i: number, j: number) => number {
  const width = rightCount + 1;
  const lengths = Array.from({ length: (leftCount + 1) * width }, () => 0);
  const at = (i: number, j: number) => lengths[i * width + j] ?? 0;
  for (let i = leftCount - 1; i >= 0; i--) {
    for (let j = rightCount - 1; j >= 0; j--) {
      lengths[i * width + j] = matches(i, j) ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
    }
  }
  return at;
}

/** The longest run of positions, in order, where `matches` pairs a step of the left with one of the right. */
function alignSteps(leftCount: number, rightCount: number, matches: Matches): [number, number][] {
  const at = commonLengths(leftCount, rightCount, matches);
  const pairs: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < leftCount && j < rightCount) {
    if (matches(i, j)) {
      pairs.push([i, j]);
      i++;
      j++;
    } else if (at(i + 1, j) >= at(i, j + 1)) i++;
    else j++;
  }
  return pairs;
}

const words = (text: string): Set<string> => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu));

/** How many of their words two steps share, from 0 to 1. */
function likeness(left: MethodStep, right: MethodStep): number {
  const leftWords = words(left.text);
  const rightWords = words(right.text);
  const shared = [...leftWords].filter((word) => rightWords.has(word)).length;
  const all = new Set([...leftWords, ...rightWords]).size;
  return all === 0 ? 0 : shared / all;
}

/** From how alike two steps are taken as one step rewritten rather than one taken out and another added. */
const REWRITTEN_FROM = 0.34;

/**
 * Walks two step lists along `pairs` (positions taken as the same step, in order), handing each run between them
 * and each pair to `onGap` and `onPair`.
 */
type Walker<T> = { onGap: (was: T[], now: T[]) => void; onPair: (was: T, now: T) => void };

function walk<T>(original: readonly T[], steps: readonly T[], pairs: [number, number][], { onGap, onPair }: Walker<T>) {
  let fromOriginal = 0;
  let fromSteps = 0;
  for (const [originalIndex, stepIndex] of pairs) {
    onGap(original.slice(fromOriginal, originalIndex), steps.slice(fromSteps, stepIndex));
    const was = original[originalIndex];
    const now = steps[stepIndex];
    if (was !== undefined && now !== undefined) onPair(was, now);
    fromOriginal = originalIndex + 1;
    fromSteps = stepIndex + 1;
  }
  onGap(original.slice(fromOriginal), steps.slice(fromSteps));
}

/**
 * Steps between two the recipes share: alike ones are one step rewritten; of what is left, as many taken out as
 * added in one place are rewritten in turn, otherwise they are taken out and added.
 */
function diffGap(removed: MethodStep[], added: MethodStep[]): StepDiff[] {
  const result: StepDiff[] = [];
  const pairs = alignSteps(removed.length, added.length, (i, j) => {
    const was = removed[i];
    const now = added[j];
    return was !== undefined && now !== undefined && likeness(was, now) >= REWRITTEN_FROM;
  });
  walk(removed, added, pairs, {
    onGap: (was, now) => {
      if (was.length === now.length) {
        for (const [index, step] of now.entries()) result.push({ change: 'changed', step, original: was[index] ?? step });
        return;
      }
      for (const original of was) result.push({ change: 'removed', original });
      for (const step of now) result.push({ change: 'added', step });
    },
    onPair: (was, now) => result.push({ change: 'changed', step: now, original: was }),
  });
  return result;
}

/** The variation's steps against the original's: those both have the same, the rest compared run by run. */
function diffSteps(steps: readonly MethodStep[], original: readonly MethodStep[]): StepDiff[] {
  const originalKeys = original.map(stepIdentity);
  const stepKeys = steps.map(stepIdentity);
  const result: StepDiff[] = [];
  walk(
    original,
    steps,
    alignSteps(original.length, steps.length, (i, j) => originalKeys[i] === stepKeys[j]),
    {
      onGap: (was, now) => result.push(...diffGap(was, now)),
      onPair: (_was, now) => result.push({ change: 'same', step: now }),
    },
  );
  return result;
}

/** Compares a variation's method with the original's. Photos are left out: a step with a new photo is the same step. */
export function diffMethod(instructions: string, original: string): MethodDiff {
  const steps = instructionSteps(instructions);
  const originalSteps = instructionSteps(original);
  if (steps && originalSteps) return { kind: 'steps', steps: diffSteps(steps, originalSteps) };
  return { kind: 'text', isChanged: instructions.trim() !== original.trim(), original };
}

/** Whether a variation differs from the original at all. */
export const hasDifferences = (ingredients: IngredientsDiff, method: MethodDiff): boolean =>
  ingredients.removed.length > 0 ||
  ingredients.lines.some((line) => line.change !== 'same') ||
  (method.kind === 'text' ? method.isChanged : method.steps.some((step) => step.change !== 'same'));
