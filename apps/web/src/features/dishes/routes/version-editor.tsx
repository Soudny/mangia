import { useVersion } from '@/shared/api/use-version';
import { QueryState } from '@/shared/ui/query-state';
import type { DishDetails } from '@mangia/contracts/dishes';
import { VersionForm } from './version-form';

type Props = { versionId: number; dish: DishDetails; onSelect: (versionId: number) => void };

export function VersionEditor({ versionId, dish, onSelect }: Props) {
  const version = useVersion(versionId);
  return <QueryState query={version}>{(details) => <VersionForm version={details} dish={dish} onSelect={onSelect} />}</QueryState>;
}
