import { useState } from 'react';
import type { DishSuggestion } from '@mangia/contracts/plan';
import { picksFor, togglePick, withPortions, withVersion, type DishPick } from '../model/dish-picks';

/** The dishes the cook picked to cook, each with how many portions. */
export function useDishPicks(dishes: readonly DishSuggestion[]) {
  const [picks, setPicks] = useState<DishPick[]>([]);
  const servingsOf = (id: number) => dishes.find((dish) => dish.id === id)?.servings ?? null;
  return {
    picks,
    isPicked: (id: number) => picks.some((pick) => pick.dishId === id),
    toggle: (id: number) => {
      setPicks((current) => togglePick(current, id, servingsOf(id)));
    },
    setPortions: (id: number, portions: number) => {
      setPicks((current) => withPortions(current, id, portions));
    },
    setVersion: (id: number, versionId: number | null) => {
      setPicks((current) => withVersion(current, id, versionId));
    },
    replace: (ids: number[]) => {
      setPicks((current) => picksFor(ids, current, servingsOf));
    },
    clear: () => {
      setPicks([]);
    },
  };
}
