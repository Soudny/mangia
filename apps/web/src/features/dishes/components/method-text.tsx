import { useT } from '@/shared/i18n/use-i18n';
import { PhotoButton } from '@/shared/ui/photo-button';
import { freeMethod, instructionSteps } from '../model/instruction-steps';
import { keyed } from '../model/keyed';
import { StepPhotos, type StepPhotoActions } from './step-photos';
import { StepWait } from './step-wait';

type Props = { instructions: string; photoActions?: StepPhotoActions };

/** The method as numbered steps when written that way, otherwise as written; each step with its photos. */
export function MethodText({ instructions, photoActions }: Props) {
  const t = useT();
  if (instructions.trim() === '') return <p className="text-sm text-muted">{t('versions.noInstructions')}</p>;
  const steps = instructionSteps(instructions);
  if (!steps) {
    const method = freeMethod(instructions);
    return (
      <div>
        <p className="max-w-prose whitespace-pre-line leading-relaxed">{method.text}</p>
        <StepWait minutes={method.waitMinutes} />
        <StepPhotos images={method.images} alt={t('versions.method')} photoActions={photoActions} />
      </div>
    );
  }
  return (
    <ol className="space-y-4">
      {keyed(steps, (step) => step.text).map(({ key, item: step }, index) => (
        <li key={key} className="flex gap-3">
          <span className="num w-6 shrink-0 text-right text-lg leading-snug text-basil">{index + 1}</span>
          <div className="min-w-0 flex-1">
            <p className="max-w-prose leading-relaxed">{step.text}</p>
            <StepWait minutes={step.waitMinutes} />
            <StepPhotos images={step.images} alt={t('photos.step', { step: index + 1 })} photoActions={photoActions} />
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
      ))}
    </ol>
  );
}
