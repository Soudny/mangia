import { useT } from '@/shared/i18n/use-i18n';
import { Photo } from '@/shared/ui/photo';
import { PhotoButton } from '@/shared/ui/photo-button';
import type { ImageSource } from '@mangia/contracts/images';

type Props = {
  image: ImageSource | null;
  /** The photos the method's steps have, shown so the cook sees what comes with the recipe. */
  stepImages: ImageSource[];
  isBusy: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
};

const shown = (image: ImageSource) => (image.kind === 'stored' ? { id: image.id } : { url: image.url });
const sourceKey = (image: ImageSource) => (image.kind === 'stored' ? image.id : image.url);

export function NewDishPhoto({ image, stepImages, isBusy, onFile, onRemove }: Props) {
  const t = useT();
  return (
    <div>
      <span className="label">{t('photos.title')}</span>
      <div className="flex flex-wrap items-end gap-3">
        {image ? <Photo image={shown(image)} alt={t('photos.dishPhoto')} className="h-32 w-48 rounded-md" /> : null}
        <div className="flex gap-3 text-sm">
          <PhotoButton className="btn-secondary" isBusy={isBusy} onFile={onFile}>
            {isBusy ? t('photos.uploading') : t(image ? 'photos.change' : 'photos.addToDish')}
          </PhotoButton>
          {image ? (
            <button type="button" className="btn-ghost" disabled={isBusy} onClick={onRemove}>
              {t('photos.remove')}
            </button>
          ) : null}
        </div>
      </div>
      {stepImages.length > 0 ? (
        <div className="mt-2">
          <p className="text-sm text-muted">
            {t('photos.stepPhotosFromRecipe', { count: stepImages.length })} {t('photos.inMethodHelp')}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {stepImages.map((stepImage) => (
              <Photo key={sourceKey(stepImage)} image={shown(stepImage)} alt="" className="size-16 rounded" />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
