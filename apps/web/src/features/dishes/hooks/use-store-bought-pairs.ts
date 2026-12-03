import { useDishes } from '@/shared/api/use-dishes';
import { noPairs, toStoreBoughtPairs, type StoreBoughtPairs } from '../model/store-bought-pairs';

/** The cook's buy-or-make pairs; none while the components are loading. */
export function useStoreBoughtPairs(): StoreBoughtPairs {
  const components = useDishes('component');
  return components.data ? toStoreBoughtPairs(components.data) : noPairs;
}
