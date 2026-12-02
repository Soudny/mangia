import { useT } from '@/shared/i18n/use-i18n';
import { LanguageSwitch } from '@/shared/ui/language-switch';
import { LogoLockup } from '@/shared/ui/logo-lockup';
import { NavItem } from './nav-item';
import { NAV_ITEMS } from './nav-items';

type Props = { onSignOut: () => void };

export function MobileHeader({ onSignOut }: Props) {
  const t = useT();
  return (
    <>
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3 md:hidden">
        <LogoLockup height={26} />
        <div className="flex items-center gap-3">
          <LanguageSwitch />
          <button type="button" className="text-sm text-muted" onClick={onSignOut}>
            {t('nav.signOut')}
          </button>
        </div>
      </header>
      <nav className="flex gap-1 overflow-x-auto border-b border-line bg-surface px-2 py-1.5 md:hidden">
        {NAV_ITEMS.map((entry) => (
          <NavItem key={entry.to} entry={entry} isCompact />
        ))}
      </nav>
    </>
  );
}
