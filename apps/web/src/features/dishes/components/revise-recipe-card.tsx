import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { RecipeRevisionState } from '../hooks/use-recipe-revision';

type Props = { revision: RecipeRevisionState; isDisabled: boolean };

/** Where the cook says what to change in the recipe; the ingredients and method below change together. */
export function ReviseRecipeCard({ revision, isDisabled }: Props) {
  const t = useT();
  return (
    <form
      className="card space-y-3 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!isDisabled) revision.send();
      }}
    >
      <div>
        <label className="label" htmlFor="v-revise">
          {t('revise.title')}
        </label>
        <p id="v-revise-help" className="text-sm text-muted">
          {t('revise.help')}
        </p>
      </div>
      <textarea
        id="v-revise"
        className="input"
        rows={3}
        maxLength={2000}
        aria-describedby="v-revise-help"
        placeholder={t('revise.placeholder')}
        disabled={revision.isRevising}
        value={revision.request}
        onChange={(event) => {
          revision.changeRequest(event.target.value);
        }}
      />
      <ErrorAlert error={revision.error} />
      {revision.reply ? <Alert kind="info">{revision.reply}</Alert> : null}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-secondary" disabled={!revision.canSend || isDisabled}>
          {t(revision.isRevising ? 'revise.revising' : 'revise.send')}
        </button>
        {revision.canUndo ? (
          <button type="button" className="btn-ghost" disabled={isDisabled} onClick={revision.undo}>
            {t('revise.undo')}
          </button>
        ) : null}
        {revision.isRevising ? <span className="text-sm text-muted">{t('recipeSource.readingHelp')}</span> : null}
        {revision.canUndo ? <span className="text-sm text-muted">{t('revise.check')}</span> : null}
      </div>
    </form>
  );
}
