import type { VersionStatus } from '@mangia/contracts/cookbook';

export const versionStatusClass: Record<VersionStatus, string> = {
  experimental: 'border-dashed border-line-strong text-ink',
  active: 'border-basil/50 text-basil',
  retired: 'border-line text-muted line-through',
};
