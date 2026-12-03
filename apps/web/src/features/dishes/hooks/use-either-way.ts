import { useT } from '@/shared/i18n/use-i18n';
import type { NamedRef } from '@mangia/contracts/cookbook';
import { usePairStoreBought } from '../api/use-pair-store-bought';
import { counterpartOf } from '../model/store-bought-pairs';
import { useStoreBoughtPairs } from './use-store-bought-pairs';

/** Lets a line's ingredient or component be bought or made: pair it once, then switch between the two. */
export function useEitherWay(ref: NamedRef | null, excludeComponentId: number | undefined) {
  const t = useT();
  const pairs = useStoreBoughtPairs();
  const pairStoreBought = usePairStoreBought();
  const counterpart = ref ? counterpartOf(ref, pairs) : null;
  const isSelf = (candidate: NamedRef | null) => candidate?.type === 'component' && candidate.id === excludeComponentId;
  return {
    isAvailable: ref !== null && !isSelf(ref) && !isSelf(counterpart),
    counterpart,
    isPairing: pairStoreBought.isPending,
    pair: () => {
      if (ref) pairStoreBought.mutate({ ref: { type: ref.type, id: ref.id }, versionName: t('dishes.firstVersion') });
    },
    error: pairStoreBought.error,
  };
}
