import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import { StarInput } from './star-input';

type Props = {
  rating: number | null;
  register: UseFormRegister<{ notes?: string | null }>;
  onRatingChange: (rating: number | null) => void;
};

export function CookLogNoteFields({ rating, register, onRatingChange }: Props) {
  const t = useT();
  return (
    <>
      <div>
        <span className="label">{t('lab.rating')}</span>
        <StarInput value={rating} onChange={onRatingChange} />
      </div>
      <div>
        <label className="label" htmlFor="log-notes">
          {t('lab.notes')}
        </label>
        <textarea id="log-notes" className="input" rows={2} {...register('notes')} />
      </div>
    </>
  );
}
