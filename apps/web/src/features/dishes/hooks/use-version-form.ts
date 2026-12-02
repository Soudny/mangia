import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { VersionDetails } from '@mangia/contracts/dishes';
import { useSaveVersion } from '../api/use-save-version';
import { toDrafts, type DraftLine } from '../model/draft-lines';
import { fromDrafts, type DraftProblem } from '../model/from-drafts';
import { toVersionChanges, toVersionMeta, type VersionMeta } from '../model/version-changes';

export function useVersionForm(version: VersionDetails) {
  const saveVersion = useSaveVersion();
  const form = useForm<VersionMeta>({ defaultValues: toVersionMeta(version) });
  const [lines, setLines] = useState<DraftLine[]>(() => toDrafts(version.lines));
  const [hasLinesChanged, setHasLinesChanged] = useState(false);
  const [problem, setProblem] = useState<DraftProblem | null>(null);
  const [wasSaved, setWasSaved] = useState(false);

  const save = form.handleSubmit((meta) => {
    setWasSaved(false);
    const converted = fromDrafts(lines);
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
          setWasSaved(true);
        },
      },
    );
  });

  return {
    register: form.register,
    lines,
    changeLines: (next: DraftLine[]) => {
      setLines(next);
      setHasLinesChanged(true);
    },
    isDirty: form.formState.isDirty || hasLinesChanged,
    isSaving: saveVersion.isPending,
    save,
    problem,
    wasSaved,
    error: saveVersion.error,
  };
}
