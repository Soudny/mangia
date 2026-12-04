import { useT } from '@/shared/i18n/use-i18n';
import { LanguageSwitch } from '@/shared/ui/language-switch';
import { LogoLockup } from '@/shared/ui/logo-lockup';
import { ThemeToggle } from '@/shared/ui/theme-toggle';
import { NavItem } from './nav-item';
import { NAV_ITEMS } from './nav-items';
import { useActiveLinkInView } from './use-active-link-in-view';

type Props = { onSignOut: () => void };

/** The header and its row of links stay at the top as the page scrolls. */
export function MobileHeader({ onSignOut }: Props) {
  const t = useT();
  const navRef = useActiveLinkInView<HTMLElement>();
  return (
    <div className="sticky top-0 z-30 border-b border-line bg-surface md:hidden">
      <header className="flex items-center justify-between px-4 py-2.5">
        <LogoLockup height={26} />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitch />
          <button type="button" className="ml-1 text-sm text-muted hover:text-ink" onClick={onSignOut}>
            {t('nav.signOut')}
          </button>
        </div>
      </header>
      <nav ref={navRef} className="flex gap-1 overflow-x-auto px-2 pb-2 [scrollbar-width:none]">
        {NAV_ITEMS.map((entry) => (
          <NavItem key={entry.to} entry={entry} isCompact />
        ))}
      </nav>
    </div>
  );
}
