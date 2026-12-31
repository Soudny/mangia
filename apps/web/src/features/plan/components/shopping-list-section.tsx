import type { ReactNode } from 'react';

type Props = { title: string; help: string; children: ReactNode };

/** A part of the shopping list: one or more groups of items. */
export function ShoppingListSection({ title, help, children }: Props) {
  return (
    <section>
      <h2 className="font-semibold">{title}</h2>
      <p className="mb-2 text-xs text-muted">{help}</p>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
