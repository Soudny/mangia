import { Link, useNavigate, useParams } from 'react-router';
import { authClient } from '@/shared/auth/auth-client';
import { LanguageSwitch } from '@/shared/ui/language-switch';
import { LogoLockup } from '@/shared/ui/logo-lockup';
import { Spinner } from '@/shared/ui/spinner';
import { useSaveSharedRecipe } from '../api/use-save-shared-recipe';
import { useSharedRecipe } from '../api/use-shared-recipe';
import type { SharedReader } from '../components/shared-recipe-actions';
import { SharedRecipeNotFound } from '../components/shared-recipe-not-found';
import { dishPath } from '../model/dishes-path';
import { SharedRecipeBody } from './shared-recipe-body';

/** A recipe its cook made public: anyone with the link reads it; a signed-in cook can save a copy. */
export function SharedRecipePage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const recipe = useSharedRecipe(slug);
  const session = authClient.useSession();
  const save = useSaveSharedRecipe(slug);

  const readerOf = (ownDishId: number | null): SharedReader => {
    if (!session.data) return { kind: 'guest', signInPath: `/login?next=${encodeURIComponent(`/r/${slug}`)}` };
    return ownDishId === null ? { kind: 'cook' } : { kind: 'owner', dishPath: dishPath(ownDishId) };
  };

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <Link to="/" aria-label="mangia">
            <LogoLockup height={26} />
          </Link>
          <LanguageSwitch />
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6 md:py-10">
        {recipe.isPending ? <Spinner /> : null}
        {recipe.isError ? <SharedRecipeNotFound /> : null}
        {recipe.data ? (
          <SharedRecipeBody
            recipe={recipe.data}
            reader={readerOf(recipe.data.ownDishId)}
            isSaving={save.isPending}
            saveError={save.error}
            onSave={() => {
              save.mutate(undefined, { onSuccess: ({ id }) => void navigate(dishPath(id)) });
            }}
          />
        ) : null}
      </main>
    </div>
  );
}
