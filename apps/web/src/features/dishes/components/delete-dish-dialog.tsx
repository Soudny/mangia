import { useState } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import { Modal } from '@/shared/ui/modal';
import type { DishDetails } from '@mangia/contracts/dishes';
import { shortLink } from '../model/source-link';

type Props = {
  dish: DishDetails;
  isDeleting: boolean;
  error: unknown;
  onDelete: (reason: string) => void;
  onClose: () => void;
};

const MAX_REASON_LENGTH = 1000;

/** Asks the cook to confirm a delete and, if they like, to say why: they are reminded of it if they read its link again. */
export function DeleteDishDialog({ dish, isDeleting, error, onDelete, onClose }: Props) {
  const t = useT();
  const [reason, setReason] = useState('');
  return (
    <Modal title={t('dishes.deleteTitle', { name: dish.name })} onClose={onClose}>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          onDelete(reason);
        }}
      >
        <div>
          <label className="label" htmlFor="delete-reason">
            {t('dishes.deleteReason')}
          </label>
          <textarea
            id="delete-reason"
            className="input"
            rows={3}
            autoFocus
            maxLength={MAX_REASON_LENGTH}
            placeholder={t('dishes.deleteReasonPlaceholder')}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
            }}
          />
          {dish.sourceUrl ? (
            <p className="mt-1 text-sm text-muted">{t('dishes.deleteReasonHelp', { link: shortLink(dish.sourceUrl) })}</p>
          ) : null}
        </div>
        <ErrorAlert error={error} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="btn-danger" disabled={isDeleting}>
            {t('common.yesDelete')}
          </button>
          <button type="button" className="btn-ghost" disabled={isDeleting} onClick={onClose}>
            {t('common.cancel')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
