import { useT } from '@/shared/i18n/use-i18n';
import { Photo } from '@/shared/ui/photo';
import type { ImageSource } from '@mangia/contracts/images';

/** What the cook can do with the method's photos while reading it: add one to a step, or take one off. */
export type StepPhotoActions = { isBusy: boolean; onAdd: (step: number, file: File) => void; onRemove: (id: string) => void };

type Props = { images: ImageSource[]; alt: string; photoActions?: StepPhotoActions };

const sourceKey = (image: ImageSource) => (image.kind === 'stored' ? image.id : image.url);

export function StepPhotos({ images, alt, photoActions }: Props) {
  const t = useT();
  if (images.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {images.map((image) => (
        <figure key={sourceKey(image)} className="relative">
          <Photo
            image={image.kind === 'stored' ? { id: image.id } : { url: image.url }}
            alt={alt}
            className="h-40 w-56 rounded-md sm:h-48 sm:w-72"
          />
          {photoActions && image.kind === 'stored' ? (
            <button
              type="button"
              className="btn-secondary absolute right-1.5 top-1.5 px-2 py-0.5 text-xs"
              disabled={photoActions.isBusy}
              onClick={() => {
                photoActions.onRemove(image.id);
              }}
            >
              {t('photos.remove')}
            </button>
          ) : null}
        </figure>
      ))}
    </div>
  );
}
