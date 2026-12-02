import type { Tier } from '@mangia/contracts/cookbook';

export const tierClass: Record<Tier, string> = {
  best: 'border-basil bg-basil-soft text-ink',
  good: 'border-basil/50 bg-surface text-ink',
  fallback: 'border-line bg-surface text-muted',
  no: 'border-danger bg-surface text-danger',
};
