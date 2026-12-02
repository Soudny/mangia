import { useDishLab } from '@/shared/api/use-dish-lab';
import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishDetails, VersionDetails } from '@mangia/contracts/dishes';
import { InstructionsField } from '../components/instructions-field';
import { SaveBar } from '../components/save-bar';
import { VersionActions } from '../components/version-actions';
import { VersionMetaFields } from '../components/version-meta-fields';
import { useVersionActions } from '../hooks/use-version-actions';
import { useVersionForm } from '../hooks/use-version-form';
import { LinesEditor } from './lines-editor';

type Props = { version: VersionDetails; dish: DishDetails; onSelect: (versionId: number) => void };

export function VersionForm({ version, dish, onSelect }: Props) {
  const t = useT();
  const form = useVersionForm(version);
  const actions = useVersionActions(version, dish, onSelect);
  const lab = useDishLab(dish.id);
  return (
    <section className="min-w-0 space-y-6">
      {form.problem ? <Alert>{t(`versions.${form.problem}`)}</Alert> : null}
      {form.wasSaved ? <Alert kind="success">{t('versions.saved')}</Alert> : null}
      <ErrorAlert error={form.error ?? actions.error} />
      <VersionActions
        canMakeMain={actions.canMakeMain}
        canDelete={actions.canDelete}
        isDisabled={form.isDirty}
        onMakeMain={actions.makeMain}
        onTryVariation={actions.tryVariation}
        onDelete={actions.remove}
      />
      <VersionMetaFields register={form.register} version={version} />
      <div>
        <h2 className="mb-2 font-semibold">{t('versions.ingredients')}</h2>
        <LinesEditor
          lines={form.lines}
          onChange={form.changeLines}
          excludeComponentId={dish.kind === 'component' ? dish.id : undefined}
          records={lab.data?.records}
        />
      </div>
      <InstructionsField register={form.register} />
      <SaveBar
        isDirty={form.isDirty}
        isSaving={form.isSaving}
        onSave={() => {
          void form.save();
        }}
      />
    </section>
  );
}
