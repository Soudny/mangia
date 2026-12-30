import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishDetails, VersionDetails } from '@mangia/contracts/dishes';
import { InstructionsField } from '../components/instructions-field';
import { ReviseRecipeCard } from '../components/revise-recipe-card';
import { SaveBar } from '../components/save-bar';
import { VersionMetaFields } from '../components/version-meta-fields';
import { useVersionForm } from '../hooks/use-version-form';
import { LinesEditor } from './lines-editor';

type Props = { version: VersionDetails; dish: DishDetails; onDone: () => void };

/** Edits a version's recipe: by asking for a change, by hand, or both, before saving. */
export function VersionForm({ version, dish, onDone }: Props) {
  const t = useT();
  const form = useVersionForm(version, onDone);
  const { isRevising } = form.revision;
  return (
    <section className="min-w-0 space-y-6">
      <ReviseRecipeCard revision={form.revision} isDisabled={form.isSaving} />
      {form.problem ? <Alert>{t(`versions.${form.problem}`)}</Alert> : null}
      <ErrorAlert error={form.error} />
      {/* The recipe is replaced when the change comes back, so it can't be edited meanwhile. */}
      <fieldset className={`min-w-0 space-y-6 ${isRevising ? 'opacity-60' : ''}`} disabled={isRevising} aria-busy={isRevising}>
        <VersionMetaFields register={form.register} version={version} />
        <div>
          <h2 className="mb-2 font-semibold">{t('versions.ingredients')}</h2>
          <LinesEditor
            lines={form.lines}
            onChange={form.changeLines}
            excludeComponentId={dish.kind === 'component' ? dish.id : undefined}
          />
        </div>
        <InstructionsField control={form.control} />
      </fieldset>
      <SaveBar
        isDirty={form.isDirty}
        isSaving={form.isSaving}
        isDisabled={isRevising}
        onSave={() => {
          void form.save();
        }}
        onDone={onDone}
      />
    </section>
  );
}
