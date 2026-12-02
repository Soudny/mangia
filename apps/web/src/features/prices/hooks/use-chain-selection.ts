import { useState } from 'react';
import type { PreferredChainsDetails } from '@mangia/contracts/prices';
import { useSetPreferredChains } from '../api/use-set-preferred-chains';
import { toggleChain } from '../model/chain-groups';

export function useChainSelection(details: PreferredChainsDetails) {
  const setPreferredChains = useSetPreferredChains();
  const [edited, setEdited] = useState<ReadonlySet<string> | null>(null);
  const [wasSaved, setWasSaved] = useState(false);
  const picked = edited ?? new Set(details.selected);

  const edit = (next: ReadonlySet<string>) => {
    setWasSaved(false);
    setEdited(next);
  };

  const save = () => {
    setPreferredChains.mutate(
      { chains: [...picked] },
      {
        onSuccess: () => {
          setEdited(null);
          setWasSaved(true);
        },
      },
    );
  };

  return {
    picked,
    toggle: (code: string) => {
      edit(toggleChain(picked, code));
    },
    selectAll: () => {
      edit(new Set(details.chains.map((chain) => chain.code)));
    },
    clear: () => {
      edit(new Set());
    },
    save,
    isSaving: setPreferredChains.isPending,
    wasSaved,
    error: setPreferredChains.error,
  };
}
