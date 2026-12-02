import { useT } from '@/shared/i18n/use-i18n';

type Props = { isStaple: boolean; onChange: (isStaple: boolean) => void };

export function StapleToggle({ isStaple, onChange }: Props) {
  const t = useT();
  return (
    <label className="flex items-center gap-2 text-sm text-muted" title={t('ingredients.stapleHelp')}>
      <input
        type="checkbox"
        checked={isStaple}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
      />
      {t('ingredients.staple')}
    </label>
  );
}
