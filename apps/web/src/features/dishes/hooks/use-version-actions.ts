import { useT } from '@/shared/i18n/use-i18n';
import type { DishDetails, VersionDetails } from '@mangia/contracts/dishes';
import { useCreateVariation } from '../api/use-create-variation';
import { useDeleteVersion } from '../api/use-delete-version';
import { useSetMainVersion } from '../api/use-set-main-version';
import { fallbackVersionId } from '../model/select-version';

export function useVersionActions(version: VersionDetails, dish: DishDetails, onSelect: (versionId: number) => void) {
  const t = useT();
  const setMainVersion = useSetMainVersion();
  const createVariation = useCreateVariation();
  const deleteVersion = useDeleteVersion();

  return {
    canMakeMain: !version.isMain,
    canDelete: !version.isMain && dish.versions.length > 1,
    makeMain: () => {
      setMainVersion.mutate(version.id);
    },
    tryVariation: () => {
      createVariation.mutate(
        { id: version.id, command: { name: t('versions.variationName', { name: version.name }) } },
        {
          onSuccess: ({ id }) => {
            onSelect(id);
          },
        },
      );
    },
    remove: () => {
      deleteVersion.mutate(version.id, {
        onSuccess: () => {
          const nextId = fallbackVersionId(dish);
          if (nextId !== null) onSelect(nextId);
        },
      });
    },
    error: setMainVersion.error ?? createVariation.error ?? deleteVersion.error,
  };
}
