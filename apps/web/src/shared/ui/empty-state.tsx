import type { ReactNode } from 'react';

type Props = { children: ReactNode };

export function EmptyState({ children }: Props) {
  return <div className="card px-4 py-10 text-center text-muted">{children}</div>;
}
