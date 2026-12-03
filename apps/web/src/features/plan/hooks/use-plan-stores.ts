import { useState } from 'react';
import { useUpdateShoppingPlan } from '../api/use-update-shopping-plan';

/** The plan's stores; each change is saved at once, keeping at least one store. */
export function usePlanStores(planId: number, saved: readonly string[]) {
  const update = useUpdateShoppingPlan(planId);
  const [chains, setChains] = useState<string[]>([...saved]);
  const [isEditing, setIsEditing] = useState(false);
  return {
    chains,
    isEditing,
    toggleEditing: () => {
      setIsEditing((current) => !current);
    },
    toggle: (chain: string) => {
      const next = chains.includes(chain) ? chains.filter((other) => other !== chain) : [...chains, chain];
      if (next.length === 0) return;
      setChains(next);
      update.mutate({ chains: next });
    },
    error: update.error,
  };
}
