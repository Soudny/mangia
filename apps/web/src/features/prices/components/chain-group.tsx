import type { Chain } from '@mangia/contracts/chains';
import { ChainOption } from './chain-option';

type Props = { label: string; chains: readonly Chain[]; picked: ReadonlySet<string>; onToggle: (code: string) => void };

export function ChainGroup({ label, chains, picked, onToggle }: Props) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-muted">{label}</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {chains.map((chain) => (
          <ChainOption key={chain.code} chain={chain} isPicked={picked.has(chain.code)} onToggle={onToggle} />
        ))}
      </div>
    </section>
  );
}
