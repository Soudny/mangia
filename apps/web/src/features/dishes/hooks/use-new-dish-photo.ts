import { useState } from 'react';
import { useUploadImage } from '@/shared/api/use-upload-image';
import { splitImages, type ImageSource } from '@mangia/contracts/images';

/** The photo of a dish being created: the read recipe's, or one the cook uploads. */
export function useNewDishPhoto(instructions: string) {
  const [image, setImage] = useState<ImageSource | null>(null);
  const upload = useUploadImage();
  return {
    image,
    stepImages: splitImages(instructions).images,
    isBusy: upload.isPending,
    error: upload.error,
    /** Starts from the read recipe's photo, or none. */
    reset: (imageUrl: string | null = null) => {
      setImage(imageUrl ? { kind: 'url', url: imageUrl } : null);
    },
    choose: (file: File) => {
      upload.mutate(file, {
        onSuccess: ({ id }) => {
          setImage({ kind: 'stored', id });
        },
      });
    },
    remove: () => {
      setImage(null);
    },
  };
}
