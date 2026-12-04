import { useT } from '@/shared/i18n/use-i18n';
import { Photo } from '@/shared/ui/photo';
import { PhotoButton } from '@/shared/ui/photo-button';
import type { ImageSource } from '@mangia/contracts/images';

type Props = {
  image: ImageSource | null;
  isBusy: boolean;
  onFile: (file: File) => void;
  onRemove: () => void;
};

const shown = (image: ImageSource) => (image.kind === 'stored' ? { id: image.id } : { url: image.url });

export function NewDishPhoto({ image, isBusy, onFile, onRemove }: Props) {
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
    </div>
  );
}
