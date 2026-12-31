import { useT } from '@/shared/i18n/use-i18n';

type Props = { name: string; isStaple: boolean; onChange: (isStaple: boolean) => void };

export function StapleToggle({ name, isStaple, onChange }: Props) {
  const t = useT();
  return (
    <label className="flex items-center gap-2 text-sm text-muted" title={t('ingredients.stapleHelp')}>
      <input
        type="checkbox"
        className="size-4 shrink-0"
        aria-label={`${t('ingredients.staple')}: ${name}`}
        checked={isStaple}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
      />
      <span className="@4xl:hidden">{t('ingredients.staple')}</span>
    </label>
  );
}
