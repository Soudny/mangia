import { useUploadImage } from '@/shared/api/use-upload-image';
import { useUpdateDish } from '../api/use-update-dish';

/** Sets a dish's photo from one the cook picks, or takes it off. */
export function useDishPhoto(dishId: number) {
  const upload = useUploadImage();
  const updateDish = useUpdateDish();
  const setImage = (imageId: string | null) => {
    updateDish.mutate({ id: dishId, changes: { imageId } });
  };
  return {
    isBusy: upload.isPending || updateDish.isPending,
    error: upload.error ?? updateDish.error,
    choose: (file: File) => {
      upload.mutate(file, {
        onSuccess: ({ id }) => {
          setImage(id);
        },
      });
    },
    remove: () => {
      setImage(null);
    },
  };
}
