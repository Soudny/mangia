import { useEffect, useRef } from 'react';
import { useUploadImage } from '@/shared/api/use-upload-image';
import { withoutImage, withStepImage, type ImageSource } from '@mangia/contracts/images';
import type { StepPhotoActions } from '../components/step-photos';
import { withPhoto, type MethodEdit } from '../model/method-editing';

type Options = {
  value: string;
  onChange: (text: string) => void;
  /** Puts an edit in the textarea, with the cursor where it says. */
  apply: (edit: MethodEdit) => void;
  cursor: () => number;
};

/** Photos in the method: one uploaded for the cursor's step, or for a step in the preview. */
export function useMethodPhotos({ value, onChange, apply, cursor }: Options) {
  const upload = useUploadImage();
  /** The method as it is when an upload finishes, which the cook may have typed into meanwhile. */
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  const uploaded = (file: File, place: (text: string, source: ImageSource) => MethodEdit | string) => {
    upload.mutate(file, {
      onSuccess: ({ id }) => {
        const edit = place(latest.current, { kind: 'stored', id });
        if (typeof edit === 'string') onChange(edit);
        else apply(edit);
      },
    });
  };
  const actions: StepPhotoActions = {
    isBusy: upload.isPending,
    onAdd: (step, file) => {
      uploaded(file, (text, source) => withStepImage(text, step, source));
    },
    onRemove: (id) => {
      onChange(withoutImage(value, id));
    },
  };
  return {
    isUploading: upload.isPending,
    error: upload.error,
    add: (file: File) => {
      const at = cursor();
      uploaded(file, (text, source) => withPhoto(text, at, source));
    },
    /** The preview's photo buttons, on each numbered step. */
    actions,
  };
}
