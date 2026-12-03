import { useState } from 'react';
import { useVersion } from '@/shared/api/use-version';
import { QueryState } from '@/shared/ui/query-state';
import type { DishDetails } from '@mangia/contracts/dishes';
import { VersionForm } from './version-form';
import { VersionView } from './version-view';

type Props = { versionId: number; dish: DishDetails; onSelect: (versionId: number) => void };

/** Shows a version as a recipe, or edits it. */
export function VersionEditor({ versionId, dish, onSelect }: Props) {
  const version = useVersion(versionId);
  const [isEditing, setIsEditing] = useState(false);
  return (
    <QueryState query={version}>
      {(details) =>
        isEditing ? (
          <VersionForm
            version={details}
            dish={dish}
            onDone={() => {
              setIsEditing(false);
            }}
          />
        ) : (
          <VersionView
            version={details}
            dish={dish}
            onSelect={onSelect}
            onEdit={() => {
              setIsEditing(true);
            }}
          />
        )
      }
    </QueryState>
  );
}
