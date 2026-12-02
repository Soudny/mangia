import { I18nProvider } from '@/shared/i18n/i18n-provider';
import { browserLang } from '@/shared/i18n/translate';
import { GuestMenu } from './guest-menu';

export function PublicMenuPage() {
  return (
    <I18nProvider fixedLang={browserLang()}>
      <GuestMenu />
    </I18nProvider>
  );
}
