import type { VersionStatus } from '@mangia/contracts/cookbook';
import { ConflictError, ValidationError } from '../../../shared/errors/app-error.js';

export function assertMainStaysActive(isMain: boolean, status: VersionStatus | undefined): void {
  if (isMain && status !== undefined && status !== 'active') {
    throw new ConflictError('main_version_must_stay_active', 'The main version must stay active');
  }
}

export function assertMainNotDeleted(isMain: boolean): void {
  if (isMain)
    throw new ConflictError(
      'main_version_cannot_be_deleted',
      "The main version can't be deleted. Make another version the main one first.",
    );
}

export function assertKeepsOneVersion(versionCount: number): void {
  if (versionCount <= 1) throw new ValidationError('needs_one_version', 'A recipe needs at least one version');
}
