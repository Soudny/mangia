import { useT } from '@/shared/i18n/use-i18n';
import { Photo } from '@/shared/ui/photo';
import type { SharedRecipe } from '@mangia/contracts/dishes';
import { shortLink } from '../model/source-link';

type Props = { recipe: SharedRecipe };

/** The top of a shared recipe: its photo, name, course, who shared it, and where it came from. */
export function SharedRecipeIntro({ recipe }: Props) {
  const t = useT();
  return (
    <header className="space-y-3">
      {recipe.imageId ? <Photo image={{ id: recipe.imageId }} alt={recipe.name} className="aspect-[16/9] w-full rounded-lg" /> : null}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h1 className="text-2xl font-bold tracking-tight break-words sm:text-3xl">{recipe.name}</h1>
        {recipe.course ? <span className="chip">{t(`courses.${recipe.course}`)}</span> : null}
      </div>
      {recipe.description ? <p className="max-w-prose text-muted">{recipe.description}</p> : null}
      <p className="flex flex-wrap gap-x-4 text-sm text-muted">
        {recipe.sharedBy ? <span>{t('sharedRecipe.sharedBy', { name: recipe.sharedBy })}</span> : null}
        {recipe.sourceUrl ? (
          <span>
            {t('sharedRecipe.from')}:{' '}
            <a href={recipe.sourceUrl} target="_blank" rel="noreferrer" className="break-all underline hover:text-ink">
              {shortLink(recipe.sourceUrl)}
            </a>
          </span>
        ) : null}
      </p>
    </header>
  );
}
