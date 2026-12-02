import { usePreferredChains } from '@/shared/products/use-preferred-chains';
import { QueryState } from '@/shared/ui/query-state';
import { ChainPicker } from './chain-picker';

export function StoresPage() {
  const chains = usePreferredChains();
  return (
    <div className="max-w-3xl">
      <QueryState query={chains}>{(details) => <ChainPicker details={details} />}</QueryState>
    </div>
  );
}
