import { useT } from '@/shared/i18n/use-i18n';
import { ConfirmButton } from '@/shared/ui/confirm-button';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { useDeleteCookingPlan } from '../api/use-delete-cooking-plan';
import { useUpdateCookingPlan } from '../api/use-update-cooking-plan';

type Props = { planId: number; isArchived: boolean };

/** Archives a plan (or brings it back), or deletes it, from the list of plans. */
export function PlanRowActions({ planId, isArchived }: Props) {
  const t = useT();
  const update = useUpdateCookingPlan(planId);
  const remove = useDeleteCookingPlan();
  const isBusy = update.isPending || remove.isPending;
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          className="btn-ghost px-2 py-1 text-sm"
          disabled={isBusy}
          onClick={() => {
            update.mutate({ isArchived: !isArchived });
          }}
        >
          {t(isArchived ? 'shop.unarchive' : 'shop.archive')}
        </button>
        <ConfirmButton
          className="btn-ghost px-2 py-1 text-sm text-danger"
          isDisabled={isBusy}
          onConfirm={() => {
            remove.mutate(planId);
          }}
        >
          {t('common.delete')}
        </ConfirmButton>
      </div>
      <ErrorAlert error={update.error ?? remove.error} />
    </div>
  );
}
