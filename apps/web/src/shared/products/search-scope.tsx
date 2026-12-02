import { useT } from '../i18n/use-i18n';
import { usePreferredChains } from './use-preferred-chains';

export function SearchScope() {
  const t = useT();
  const chains = usePreferredChains();
  if (!chains.data) return null;
  return (
    <p className="text-xs text-muted">
      {chains.data.isUsingAll ? t('prices.allChains') : t('prices.limitedTo', { count: chains.data.effective.length })}
    </p>
  );
}
