import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { VersionDetails } from '@mangia/contracts/dishes';
import { useSaveVersion } from '../api/use-save-version';
import { toDrafts, type DraftLine } from '../model/draft-lines';
import { fromDrafts, type DraftProblem } from '../model/from-drafts';
import { toMakeAhead, toVersionChanges, toVersionMeta, type VersionMeta } from '../model/version-changes';

/** Edits a version; `onSaved` runs once its changes are stored. */
export function useVersionForm(version: VersionDetails, onSaved: () => void) {
  const saveVersion = useSaveVersion();
  const form = useForm<VersionMeta>({ defaultValues: toVersionMeta(version) });
  const [lines, setLines] = useState<DraftLine[]>(() => toDrafts(version.lines));
  const [hasLinesChanged, setHasLinesChanged] = useState(false);
  const [problem, setProblem] = useState<DraftProblem | 'invalidMakeAhead' | null>(null);

  const save = form.handleSubmit((meta) => {
    const converted = fromDrafts(lines);
    if (toMakeAhead(meta.makeAhead) === undefined) {
      setProblem('invalidMakeAhead');
      return;
    }
    if ('problem' in converted) {
      setProblem(converted.problem);
      return;
    }
    setProblem(null);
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
  });

  return {
    register: form.register,
    control: form.control,
    lines,
    changeLines: (next: DraftLine[]) => {
      setLines(next);
      setHasLinesChanged(true);
    },
    isDirty: form.formState.isDirty || hasLinesChanged,
    isSaving: saveVersion.isPending,
    save,
    problem,
    error: saveVersion.error,
  };
}
