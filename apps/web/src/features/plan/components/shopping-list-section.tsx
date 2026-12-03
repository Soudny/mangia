import type { ReactNode } from 'react';

type Props = { title: string; help: string; children: ReactNode };

export function ShoppingListSection({ title, help, children }: Props) {
  return (
    <section>
      <h2 className="font-semibold">{title}</h2>
      <p className="mb-2 text-xs text-muted">{help}</p>
      <ul className="divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">{children}</ul>
    </section>
  );
}
