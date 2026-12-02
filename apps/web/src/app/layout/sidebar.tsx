import { useT } from '@/shared/i18n/use-i18n';
import { LanguageSwitch } from '@/shared/ui/language-switch';
import { LogoLockup } from '@/shared/ui/logo-lockup';
import { NavItem } from './nav-item';
import { NAV_ITEMS } from './nav-items';

type Props = { userName: string; userEmail: string; onSignOut: () => void };

export function Sidebar({ userName, userEmail, onSignOut }: Props) {
  const t = useT();
  return (
    <aside className="hidden w-56 shrink-0 border-r border-line bg-surface md:flex md:flex-col">
      <div className="px-5 py-5">
        <LogoLockup height={30} />
      </div>
      <nav className="flex-1 space-y-0.5 px-3">
        {NAV_ITEMS.map((entry) => (
          <NavItem key={entry.to} entry={entry} />
        ))}
      </nav>
      <div className="space-y-2 border-t border-line px-5 py-4 text-sm">
        <div className="truncate text-muted" title={userEmail}>
          {userName}
        </div>
        <div className="flex items-center justify-between gap-2">
          <button type="button" className="text-muted hover:text-ink" onClick={onSignOut}>
            {t('nav.signOut')}
          </button>
          <LanguageSwitch />
        </div>
      </div>
    </aside>
  );
}
