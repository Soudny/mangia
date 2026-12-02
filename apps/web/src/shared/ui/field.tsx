import type { ReactNode } from 'react';

type Props = {
  label: string;
  hint?: string;
  error?: string | null;
  htmlFor?: string;
  children: ReactNode;
};

export function Field({ label, hint, error, htmlFor, children }: Props) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>
        {label}
        {hint ? <span className="ml-1 font-normal text-muted">({hint})</span> : null}
      </label>
      {children}
      {error ? <p className="mt-1 text-sm text-danger">{error}</p> : null}
    </div>
  );
}
