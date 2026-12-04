import { useT } from '@/shared/i18n/use-i18n';
import { Photo } from '@/shared/ui/photo';
import { PhotoButton } from '@/shared/ui/photo-button';

type Props = { imageId: string | null; name: string; isBusy: boolean; onFile: (file: File) => void; onRemove: () => void };

/** The dish's photo with what the cook can do with it, or a button to add one. */
export function DishPhoto({ imageId, name, isBusy, onFile, onRemove }: Props) {
  const t = useT();
  if (!imageId) {
    return (
      <PhotoButton className="btn-secondary mb-3" isBusy={isBusy} onFile={onFile}>
        {isBusy ? t('photos.uploading') : t('photos.addToDish')}
      </PhotoButton>
    );
  }
  return (
    <figure className="mb-4">
      <Photo image={{ id: imageId }} alt={name} className="aspect-[16/9] w-full max-w-3xl rounded-lg sm:aspect-[21/9]" />
      <figcaption className="mt-1.5 flex gap-3 text-sm">
        <PhotoButton className="text-muted hover:text-basil disabled:opacity-50" isBusy={isBusy} onFile={onFile}>
          {isBusy ? t('photos.uploading') : t('photos.change')}
        </PhotoButton>
        <button type="button" className="text-muted hover:text-danger disabled:opacity-50" disabled={isBusy} onClick={onRemove}>
          {t('photos.remove')}
        </button>
      </figcaption>
    </figure>
  );
}
