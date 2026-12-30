import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { RevisionRecipe, VersionDetails } from '@mangia/contracts/dishes';
import { useSaveVersion } from '../api/use-save-version';
import { toDrafts, type DraftLine } from '../model/draft-lines';
import { draftProblem, fromDrafts, type DraftProblem } from '../model/from-drafts';
import { revisedLines, revisedMeta, toRevisionRecipe } from '../model/recipe-revision';
import { toMakeAhead, toVersionChanges, toVersionMeta, type VersionMeta } from '../model/version-changes';
import { useCreateNewItems } from './use-create-new-items';
import { useRecipeRevision } from './use-recipe-revision';

type Snapshot = { meta: VersionMeta; lines: DraftLine[]; hasLinesChanged: boolean };

/** Edits a version, by hand or by asking for a change; `onSaved` runs once its changes are stored. */
export function useVersionForm(version: VersionDetails, onSaved: () => void) {
  const saveVersion = useSaveVersion();
  const form = useForm<VersionMeta>({ defaultValues: toVersionMeta(version) });
  const [lines, setLines] = useState<DraftLine[]>(() => toDrafts(version.lines));
  const [hasLinesChanged, setHasLinesChanged] = useState(false);
  const [problem, setProblem] = useState<DraftProblem | 'invalidMakeAhead' | null>(null);
  const newItems = useCreateNewItems(setLines);

  const setMeta = (meta: VersionMeta) => {
    for (const field of ['name', 'status', 'servings', 'makeAhead', 'instructions'] as const) {
      form.setValue(field, meta[field], { shouldDirty: true });
    }
  };
  const revision = useRecipeRevision<Snapshot>({
    versionId: version.id,
    recipe: () => toRevisionRecipe(form.getValues(), lines),
    apply: (recipe: RevisionRecipe) => {
      setMeta(revisedMeta(form.getValues(), recipe));
      setLines(revisedLines(recipe));
      setHasLinesChanged(true);
      setProblem(null);
    },
    snapshot: () => ({ meta: { ...form.getValues() }, lines, hasLinesChanged }),
    restore: (before) => {
      setMeta(before.meta);
      setLines(before.lines);
      setHasLinesChanged(before.hasLinesChanged);
    },
  });

  const store = (meta: VersionMeta, ready: readonly DraftLine[]) => {
    const converted = fromDrafts(ready);
    if ('problem' in converted) {
      setProblem(converted.problem);
      return;
    }
    saveVersion.mutate(
      { id: version.id, changes: toVersionChanges(meta, version.name), lines: converted.lines },
      {
        onSuccess: () => {
          form.reset(meta);
          setHasLinesChanged(false);
          onSaved();
        },
      },
    );
  };

  const save = form.handleSubmit((meta) => {
    const found = toMakeAhead(meta.makeAhead) === undefined ? 'invalidMakeAhead' : draftProblem(lines);
    setProblem(found);
    if (found) return;
    newItems.createAll(lines, (ready) => {
      store(meta, ready);
    });
  });

  return {
    register: form.register,
    control: form.control,
    lines,
    changeLines: (next: DraftLine[]) => {
      setLines(next);
      setHasLinesChanged(true);
    },
    revision,
    isDirty: form.formState.isDirty || hasLinesChanged,
    isSaving: saveVersion.isPending || newItems.isCreating,
    save,
    problem,
    error: saveVersion.error ?? newItems.error,
  };
}
