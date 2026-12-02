import { useDishes } from '@/shared/api/use-dishes';
import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { Spinner } from '@/shared/ui/spinner';
import { ChoiceFields } from '../components/choice-fields';
import { CookLogNoteFields } from '../components/cook-log-note-fields';
import { CookLogTargetFields } from '../components/cook-log-target-fields';
import { useCookLogForm } from '../hooks/use-cook-log-form';

type Props = { fixedDishId?: number; onLogged?: (dishId: number) => void };

export function CookLogPanel({ fixedDishId, onLogged }: Props) {
  const t = useT();
  const dishes = useDishes();
  const form = useCookLogForm({ fixedDishId, onLogged });
  return (
    <form onSubmit={form.submit} className="card space-y-4 p-4">
      {form.isLogged ? <Alert kind="success">{t('lab.logged')}</Alert> : null}
      {form.hasInvalidInput ? <Alert>{t('common.somethingWrong')}</Alert> : null}
      <ErrorAlert error={form.error} />
      <CookLogTargetFields
        dishes={fixedDishId === undefined ? (dishes.data ?? []) : null}
        dishId={form.dishId}
        dish={form.dish.data}
        versionId={form.versionId}
        register={form.register}
        onPickDish={form.pickDish}
        onPickVersion={form.pickVersion}
      />
      {form.versionId !== null && form.version.isPending ? <Spinner /> : null}
      {form.slots.length > 0 && <ChoiceFields slots={form.slots} choices={form.choices} onPick={form.pickChoice} />}
      <CookLogNoteFields rating={form.rating} register={form.register} onRatingChange={form.setRating} />
      <button type="submit" className="btn-primary" disabled={!form.canSubmit}>
        {t('lab.saveCook')}
      </button>
    </form>
  );
}
