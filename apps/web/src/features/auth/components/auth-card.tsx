import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { LanguageSwitch } from '@/shared/ui/language-switch';
import { LogoLockup } from '@/shared/ui/logo-lockup';

type Props = { title: string; children: ReactNode };

export function AuthCard({ title, children }: Props) {
  const t = useT();
  return (
    <main className="flex min-h-dvh items-start justify-center px-4 py-12 sm:items-center">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <LogoLockup height={48} className="mx-auto" />
          <p className="mt-1 text-sm text-muted">{t('app.tagline')}</p>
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
