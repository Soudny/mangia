import { useT } from '@/shared/i18n/use-i18n';
import { LanguageSwitch } from '@/shared/ui/language-switch';
import { LogoLockup } from '@/shared/ui/logo-lockup';
import { ThemeToggle } from '@/shared/ui/theme-toggle';
import { NAV_GROUPS } from './nav-items';
import { NavSection } from './nav-section';

type Props = { userName: string; userEmail: string; onSignOut: () => void };

/** Stays in view as the page scrolls; only its links scroll, on a screen too short for them. */
export function Sidebar({ userName, userEmail, onSignOut }: Props) {
  const t = useT();
  return (
    <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 border-r border-line bg-surface md:flex md:flex-col">
      <div className="px-5 py-5">
        <LogoLockup height={30} />
      </div>
      <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group) => (
          <NavSection key={group.entries[0]?.to} group={group} />
        ))}
      </nav>
      <div className="space-y-3 border-t border-line px-5 py-4 text-sm">
        <div className="min-w-0">
          <div className="truncate font-semibold">{userName}</div>
          <div className="truncate text-xs text-muted">{userEmail}</div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <button type="button" className="text-muted hover:text-ink" onClick={onSignOut}>
            {t('nav.signOut')}
          </button>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <LanguageSwitch />
          </div>
        </div>
      </div>
    </aside>
  );
}
