import { useT } from '@/shared/i18n/use-i18n';
import { tierClass } from '@/shared/ui/tier-styles';
import { Tier, TIERS } from '@mangia/contracts/cookbook';

type Props = { tier: Tier; onChange: (tier: Tier) => void };

export function TierSelect({ tier, onChange }: Props) {
  const t = useT();
  return (
    <select
      className={`input w-36 ${tierClass[tier]}`}
      value={tier}
      aria-label={t('versions.tier')}
      onChange={(event) => {
        onChange(Tier.parse(event.target.value));
      }}
    >
      {TIERS.map((option) => (
        <option key={option} value={option}>
          {t(`tiers.${option}`)}
        </option>
      ))}
    </select>
  );
}
