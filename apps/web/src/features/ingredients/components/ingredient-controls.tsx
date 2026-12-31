import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import type { IngredientListItem, UpdateIngredientCommand } from '@mangia/contracts/ingredients';
import { CategorySelect } from './category-select';
import { ProductLinkActions } from './product-link-actions';
import { StapleToggle } from './staple-toggle';

type Props = {
  ingredient: IngredientListItem;
  isBusy: boolean;
  onChange: (changes: UpdateIngredientCommand) => void;
  onLink: () => void;
  onDelete: () => void;
};

/** What can be changed about an ingredient in its row: one cell of the ingredient grid each. */
export function IngredientControls({ ingredient, isBusy, onChange, onLink, onDelete }: Props) {
  const t = useT();
  return (
    <>
      <div className="col-span-3 @4xl:col-span-1">
        <CategorySelect
          name={ingredient.name}
          category={ingredient.category}
          isBusy={isBusy}
          onChange={(category) => {
            onChange({ category });
          }}
        />
      </div>
      <StapleToggle
        name={ingredient.name}
        isStaple={ingredient.isStaple}
        onChange={(isStaple) => {
          onChange({ isStaple });
        }}
      />
      <div className="col-span-3 min-w-0 @4xl:col-span-1">
        <ProductLinkActions ingredient={ingredient} onManage={onLink} />
      </div>
      {/* Asking to confirm takes more room than the column: it opens over the whole product cell. */}
      <div className="flex justify-end">
        <div className="relative z-10 flex w-max shrink-0 justify-end bg-surface has-[span]:min-w-[calc(100cqw-2rem)] @4xl:has-[span]:min-w-[17.25rem]">
          <ConfirmButton className="btn-ghost px-2 py-1 text-danger" onConfirm={onDelete}>
            {t('common.delete')}
          </ConfirmButton>
        </div>
      </div>
    </>
  );
}
