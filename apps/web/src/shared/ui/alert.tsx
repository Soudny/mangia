import type { ReactNode } from 'react';

type Kind = 'error' | 'info' | 'success';

type Props = { kind?: Kind; children: ReactNode };

const STYLES: Record<Kind, string> = {
  error: 'border-danger bg-surface text-danger',
  info: 'border-basil/30 bg-basil-soft text-ink',
  success: 'border-basil/40 bg-basil-soft text-ink',
};

export function Alert({ kind = 'error', children }: Props) {
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-md border px-3 py-2 text-sm ${STYLES[kind]}`}>
      {children}
    </div>
  );
}
