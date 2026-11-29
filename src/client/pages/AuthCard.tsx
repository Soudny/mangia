import type { ReactNode } from 'react';
import { useT } from '../i18n/i18n';
import { LanguageSwitch } from '../ui/LanguageSwitch';

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  const t = useT();
  return (
    <main className="flex min-h-dvh items-start justify-center px-4 py-12 sm:items-center">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="text-3xl font-bold tracking-tight text-accent">{t('app.name')}</div>
          <p className="mt-1 text-sm text-ink-soft">{t('app.tagline')}</p>
        </div>
        <div className="mb-3 flex justify-end">
          <LanguageSwitch />
        </div>
        <div className="card p-6">
          <h1 className="mb-5 text-xl font-semibold">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}
