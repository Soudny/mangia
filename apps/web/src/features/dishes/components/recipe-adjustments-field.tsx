import { useT } from '@/shared/i18n/use-i18n';

type Props = { value: string; onChange: (adjustments: string) => void; isDisabled: boolean };

/** What the cook wants different from the recipe they are reading, worked in as it is read. */
export function RecipeAdjustmentsField({ value, onChange, isDisabled }: Props) {
  const t = useT();
  return (
    <div>
      <label className="label" htmlFor="recipe-adjustments">
        {t('recipeSource.adjustments')} <span className="font-normal text-muted">({t('common.optional')})</span>
      </label>
      <p id="recipe-adjustments-help" className="mb-1 text-sm text-muted">
        {t('recipeSource.adjustmentsHelp')}
      </p>
      <textarea
        id="recipe-adjustments"
        className="input"
        rows={3}
        maxLength={2000}
        aria-describedby="recipe-adjustments-help"
        placeholder={t('recipeSource.adjustmentsPlaceholder')}
        disabled={isDisabled}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </div>
  );
}
