import { ErrorAlert } from '@/shared/ui/error-alert';
import type { NamedRef } from '@mangia/contracts/cookbook';
import { EitherWayToggle } from '../components/either-way-toggle';
import { useEitherWay } from '../hooks/use-either-way';

type Props = { value: NamedRef | null; excludeComponentId: number | undefined; onChange: (ref: NamedRef) => void };

export function EitherWay({ value, excludeComponentId, onChange }: Props) {
  const eitherWay = useEitherWay(value, excludeComponentId);
  if (!value || !eitherWay.isAvailable) return null;
  return (
    <div className="mt-2 space-y-2">
      <EitherWayToggle
        value={value}
        counterpart={eitherWay.counterpart}
        isPairing={eitherWay.isPairing}
        onSwitch={onChange}
        onPair={eitherWay.pair}
      />
      <ErrorAlert error={eitherWay.error} />
    </div>
  );
}
