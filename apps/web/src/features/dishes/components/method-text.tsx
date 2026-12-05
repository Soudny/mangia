import { useT } from '@/shared/i18n/use-i18n';
import { instructionSteps } from '../model/instruction-steps';
import { keyed } from '../model/keyed';
import type { MethodDiff, StepDiff } from '../model/version-diff';
import { FreeMethod } from './free-method';
import { MethodStepItem } from './method-step-item';
import { RemovedStepItem } from './removed-step-item';
import type { StepPhotoActions } from './step-photos';

/** How the method compares with the version this one was copied from, and that version's name. */
export type MethodComparison = { diff: MethodDiff; originalName: string };

type Props = { instructions: string; photoActions?: StepPhotoActions; comparison?: MethodComparison | null };

const entryKey = (entry: StepDiff) => `${entry.change}:${entry.change === 'removed' ? entry.original.text : entry.step.text}`;

/** Each entry with its step number among the variation's own steps (removed steps have none). */
const numbered = (entries: readonly StepDiff[]) => {
  let next = 0;
  return entries.map((entry) => ({ entry, index: entry.change === 'removed' ? -1 : next++ }));
};

type Shown = { kind: 'free'; changedFrom: { original: string; originalName: string } | null } | { kind: 'steps'; entries: StepDiff[] };

/** Whether the method shows as free text (and whether that changed) or as steps, compared or not. */
function toShown(instructions: string, comparison: MethodComparison | null | undefined): Shown {
  const diff = comparison?.diff;
  if (diff?.kind === 'text') {
    return { kind: 'free', changedFrom: diff.isChanged ? { original: diff.original, originalName: comparison?.originalName ?? '' } : null };
  }
  if (diff?.kind === 'steps') return { kind: 'steps', entries: diff.steps };
  const steps = instructionSteps(instructions);
  if (!steps && instructions.trim() !== '') return { kind: 'free', changedFrom: null };
  return { kind: 'steps', entries: (steps ?? []).map((step) => ({ change: 'same', step })) };
}

/**
 * The method as numbered steps when written that way, otherwise as written; each step with its photos. With a
 * comparison, steps that are new, changed or taken out since the original are highlighted.
 */
export function MethodText({ instructions, photoActions, comparison }: Props) {
  const t = useT();
  const originalName = comparison?.originalName ?? '';
  const shown = toShown(instructions, comparison);
  if (shown.kind === 'free') return <FreeMethod instructions={instructions} photoActions={photoActions} changedFrom={shown.changedFrom} />;
  const { entries } = shown;
  if (entries.length === 0) return <p className="text-sm text-muted">{t('versions.noInstructions')}</p>;
  return (
    <ol className="space-y-4">
      {keyed(numbered(entries), ({ entry }) => entryKey(entry)).map(({ key, item: { entry, index } }) =>
        entry.change === 'removed' ? (
          <RemovedStepItem key={key} step={entry.original} originalName={originalName} />
        ) : (
          <MethodStepItem key={key} entry={entry} index={index} originalName={originalName} photoActions={photoActions} />
        ),
      )}
    </ol>
  );
}
