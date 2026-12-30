import { useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { Modal } from '@/shared/ui/modal';
import type { CreateVariationCommand, VersionDetails } from '@mangia/contracts/dishes';
import { useCreateVariation } from '../api/use-create-variation';

type Props = { version: VersionDetails; onCreated: (versionId: number) => void; onClose: () => void };

/** Asks what a variation will do differently, and creates it with that worked into the ingredients and the method. */
export function TryVariationDialog({ version, onCreated, onClose }: Props) {
  const t = useT();
  const createVariation = useCreateVariation();
  const [changes, setChanges] = useState('');
  const isCreating = createVariation.isPending;
  const create = (command: CreateVariationCommand) => {
    createVariation.mutate(
      { id: version.id, command },
      {
        onSuccess: ({ id }) => {
          onClose();
          onCreated(id);
        },
      },
    );
  };
  return (
    <Modal title={t('versions.variation')} onClose={onClose}>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (changes.trim() !== '' && !isCreating) create({ changes });
        }}
      >
        <div>
          <label className="label" htmlFor="variation-changes">
            {t('versions.variationQuestion')}
          </label>
          <textarea
            id="variation-changes"
            className="input"
            rows={4}
            autoFocus
            maxLength={2000}
            aria-describedby="variation-help"
            placeholder={t('versions.variationPlaceholder')}
            disabled={isCreating}
            value={changes}
            onChange={(event) => {
              setChanges(event.target.value);
            }}
          />
          <p id="variation-help" className="mt-1 text-sm text-muted">
            {t('versions.variationHelp')}
          </p>
        </div>
        <ErrorAlert error={createVariation.error} />
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" className="btn-primary" disabled={changes.trim() === '' || isCreating}>
            {t(isCreating ? 'versions.creatingVariation' : 'versions.createVariation')}
          </button>
          <button
            type="button"
            className="btn-ghost"
            disabled={isCreating}
            onClick={() => {
              create({ name: t('versions.variationName', { name: version.name }) });
            }}
          >
            {t('versions.copyUnchanged')}
          </button>
          {isCreating ? <span className="text-sm text-muted">{t('recipeSource.readingHelp')}</span> : null}
        </div>
      </form>
    </Modal>
  );
}
