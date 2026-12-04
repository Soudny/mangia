import { useMutation } from '@tanstack/react-query';
import { UploadedImage } from '@mangia/contracts/images';
import { api } from './api-client';

/** Stores a photo; answers its id, to attach to a dish or a step. */
export const useUploadImage = () =>
  useMutation({
    mutationFn: (file: File) => api.upload('/images', file, UploadedImage),
  });
