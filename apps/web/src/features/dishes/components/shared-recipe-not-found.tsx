import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';

/** A link to a recipe that is no longer shared, or never was. */
export function SharedRecipeNotFound() {
  const t = useT();
  return (
    <div className="card space-y-3 p-8 text-center">
      <p className="text-muted">{t('sharedRecipe.notFound')}</p>
      <Link to="/" className="font-semibold text-basil hover:underline">
        {t('sharedRecipe.home')} →
      </Link>
    </div>
  );
}
