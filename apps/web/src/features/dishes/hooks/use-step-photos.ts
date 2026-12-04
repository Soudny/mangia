import { useMutation } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { useInvalidateCookbook } from '@/shared/api/use-invalidate-cookbook';
import { useUploadImage } from '@/shared/api/use-upload-image';
import { withoutImage, withStepImage } from '@mangia/contracts/images';
import type { StepPhotoActions } from '../components/step-photos';

/** Adds photos to a version's steps and takes them off, saving its method each time. */
export function useStepPhotos(versionId: number, instructions: string): StepPhotoActions & { error: unknown } {
  const upload = useUploadImage();
  const invalidateCookbook = useInvalidateCookbook();
  const save = useMutation({
    mutationFn: (next: string) => api.command('PATCH', `/versions/${String(versionId)}`, { instructions: next }),
    onSuccess: invalidateCookbook,
  });
  return {
    isBusy: upload.isPending || save.isPending,
    error: upload.error ?? save.error,
    onAdd: (step, file) => {
      upload.mutate(file, {
        onSuccess: ({ id }) => {
          save.mutate(withStepImage(instructions, step, { kind: 'stored', id }));
        },
      });
    },
    onRemove: (id) => {
      save.mutate(withoutImage(instructions, id));
    },
  };
}
