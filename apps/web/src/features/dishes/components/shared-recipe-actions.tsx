import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';

/** Who is reading: a guest, the cook who shared it (their dish), or another signed-in cook. */
export type SharedReader = { kind: 'guest'; signInPath: string } | { kind: 'owner'; dishPath: string } | { kind: 'cook' };

type Props = { reader: SharedReader; isSaving: boolean; error: unknown; onSave: () => void };

/** What a reader can do with a shared recipe: save a copy, sign in to save one, or open their own. */
export function SharedRecipeActions({ reader, isSaving, error, onSave }: Props) {
  const t = useT();
  return (
    <aside className="card space-y-2 p-4">
      {reader.kind === 'owner' ? (
        <p className="text-sm">
          {t('sharedRecipe.yours')}{' '}
          <Link to={reader.dishPath} className="font-semibold text-basil hover:underline">
            {t('sharedRecipe.openYours')} →
          </Link>
        </p>
      ) : null}
      {reader.kind === 'guest' ? (
        <div className="flex flex-wrap items-center gap-3">
          <Link to={reader.signInPath} className="btn-primary">
            {t('sharedRecipe.signInToSave')}
          </Link>
          <p className="text-sm text-muted">{t('sharedRecipe.signInHelp')}</p>
        </div>
      ) : null}
      {reader.kind === 'cook' ? (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary" disabled={isSaving} onClick={onSave}>
            {t(isSaving ? 'sharedRecipe.saving' : 'sharedRecipe.save')}
          </button>
          <p className="text-sm text-muted">{t('sharedRecipe.saveHelp')}</p>
        </div>
      ) : null}
      <ErrorAlert error={error} />
    </aside>
  );
}
