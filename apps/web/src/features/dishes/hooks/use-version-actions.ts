import { useT } from '@/shared/i18n/use-i18n';
import type { Ref } from '@mangia/contracts/cookbook';
import type { DishDetails, VersionDetails } from '@mangia/contracts/dishes';
import { useCreateVariation } from '../api/use-create-variation';
import { useDeleteVersion } from '../api/use-delete-version';
import { usePairStoreBought } from '../api/use-pair-store-bought';
import { useSetMainVersion } from '../api/use-set-main-version';
import type { Prerequisite } from '../model/prerequisites';
import { fallbackVersionId } from '../model/select-version';

export function useVersionActions(version: VersionDetails, dish: DishDetails, onSelect: (versionId: number) => void) {
  const t = useT();
  const setMainVersion = useSetMainVersion();
  const createVariation = useCreateVariation();
  const deleteVersion = useDeleteVersion();
  const pairStoreBought = usePairStoreBought();

  const variation = (name: string, storeBoughtFor?: number[]) => {
    createVariation.mutate(
      { id: version.id, command: { name, storeBoughtFor } },
      {
        onSuccess: ({ id }) => {
          onSelect(id);
        },
      },
    );
  };

  return {
    canMakeMain: !version.isMain,
    canDelete: !version.isMain && dish.versions.length > 1,
    isBusy: createVariation.isPending || pairStoreBought.isPending,
    makeMain: () => {
      setMainVersion.mutate(version.id);
    },
    tryVariation: () => {
      variation(t('versions.variationName', { name: version.name }));
    },
    /** A variation that buys the prerequisite instead of making it. */
    buyInstead: ({ component, storeBought }: Prerequisite) => {
      if (!storeBought) return;
      variation(t('versions.storeBoughtName', { name: version.name, item: storeBought.name }), [component.id]);
    },
    /** Says the ingredient or component can be bought or made, creating its counterpart. */
    pair: (ref: Ref) => {
      pairStoreBought.mutate({ ref, versionName: t('dishes.firstVersion') });
    },
    remove: () => {
      deleteVersion.mutate(version.id, {
        onSuccess: () => {
          const nextId = fallbackVersionId(dish);
          if (nextId !== null) onSelect(nextId);
        },
      });
    },
    error: setMainVersion.error ?? createVariation.error ?? deleteVersion.error ?? pairStoreBought.error,
  };
}
