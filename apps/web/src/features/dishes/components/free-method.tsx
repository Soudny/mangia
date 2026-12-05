import { useT } from '@/shared/i18n/use-i18n';
import { freeMethod } from '../model/instruction-steps';
import { ChangeMark } from './change-mark';
import { StepPhotos, type StepPhotoActions } from './step-photos';
import { StepWait } from './step-wait';

type Props = {
  instructions: string;
  photoActions?: StepPhotoActions;
  /** The method of the version this one was copied from, when it differs, and that version's name. */
  changedFrom?: { original: string; originalName: string } | null;
};

/** The most of the original's method a tooltip shows. */
const MAX_ORIGINAL_TEXT = 600;

const shortened = (text: string) => (text.length > MAX_ORIGINAL_TEXT ? `${text.slice(0, MAX_ORIGINAL_TEXT).trimEnd()}…` : text);

/** A method written as free text, shown as written, with its waits and photos after it. */
export function FreeMethod({ instructions, photoActions, changedFrom }: Props) {
  const t = useT();
  const method = freeMethod(instructions);
  const text = (
    <div>
      <p className="max-w-prose leading-relaxed whitespace-pre-line">{method.text}</p>
      <StepWait minutes={method.waitMinutes} />
    </div>
  );
  return (
    <div>
      {changedFrom ? (
        <ChangeMark
          change="changed"
          tooltip={
            <>
              <p className="mb-1 font-semibold">{t('versionDiff.methodChangedHelp', { name: changedFrom.originalName })}</p>
              <p className="whitespace-pre-line">{shortened(freeMethod(changedFrom.original).text)}</p>
            </>
          }
        >
          {text}
        </ChangeMark>
      ) : (
        text
      )}
      <StepPhotos images={method.images} alt={t('versions.method')} photoActions={photoActions} />
    </div>
  );
}
