import type { MessageKey } from '@/shared/i18n/translate';
import type { Chain, ChainGroup } from '@mangia/contracts/chains';

export const CHAIN_GROUP_LABELS: readonly { group: ChainGroup; label: MessageKey }[] = [
  { group: 'major', label: 'stores.groupMajor' },
  { group: 'regional', label: 'stores.groupRegional' },
  { group: 'drugstore', label: 'stores.groupDrugstore' },
];

export const chainsInGroup = (chains: readonly Chain[], group: ChainGroup): Chain[] => chains.filter((chain) => chain.group === group);

export function toggleChain(picked: ReadonlySet<string>, code: string): Set<string> {
  const next = new Set(picked);
  if (next.has(code)) next.delete(code);
  else next.add(code);
  return next;
}
