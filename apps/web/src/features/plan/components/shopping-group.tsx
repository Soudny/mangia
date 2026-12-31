import type { ReactNode } from 'react';

type Props = { title?: string; children: ReactNode };

/** Items found together in the store, under its name. */
export function ShoppingGroup({ title, children }: Props) {
  return (
    <div>
      {title ? <h3 className="mb-1 text-sm font-semibold text-muted">{title}</h3> : null}
      <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">{children}</ul>
    </div>
  );
}
