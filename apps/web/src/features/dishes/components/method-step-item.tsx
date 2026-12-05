import { useT } from '@/shared/i18n/use-i18n';
import { PhotoButton } from '@/shared/ui/photo-button';
import type { StepDiff } from '../model/version-diff';
import { ChangeMark } from './change-mark';
import { StepBody } from './step-body';
import { StepPhotos, type StepPhotoActions } from './step-photos';

type Props = {
  entry: Exclude<StepDiff, { change: 'removed' }>;
  /** Its place among the variation's steps, from 0. */
  index: number;
  originalName: string;
  photoActions?: StepPhotoActions;
};

/** A numbered step, highlighted when it is new or differs from the original's. */
export function MethodStepItem({ entry, index, originalName, photoActions }: Props) {
  const t = useT();
  const body = <StepBody step={entry.step} />;
  return (
    <li className="flex gap-3">
      <span className="num w-6 shrink-0 text-right text-lg leading-snug text-basil">{index + 1}</span>
      <div className="min-w-0 flex-1">
        {entry.change === 'same' ? body : null}
        {entry.change === 'added' ? (
          <ChangeMark change="added" tooltip={t('versionDiff.addedStepHelp', { name: originalName })}>
            {body}
          </ChangeMark>
        ) : null}
        {entry.change === 'changed' ? (
          <ChangeMark
            change="changed"
            tooltip={
              <>
                <p className="mb-1 font-semibold">{t('versionDiff.changedHelp', { name: originalName })}</p>
                <StepBody step={entry.original} />
              </>
            }
          >
            {body}
          </ChangeMark>
        ) : null}
        <StepPhotos images={entry.step.images} alt={t('photos.step', { step: index + 1 })} photoActions={photoActions} />
        {photoActions ? (
          <PhotoButton
            className="mt-1 text-xs text-muted underline-offset-2 hover:text-basil hover:underline disabled:opacity-50"
            isBusy={photoActions.isBusy}
            onFile={(file) => {
              photoActions.onAdd(index, file);
            }}
          >
            {t('photos.addToStep')}
          </PhotoButton>
        ) : null}
      </div>
    </li>
  );
}
