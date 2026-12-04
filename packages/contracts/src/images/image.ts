import { z } from 'zod';

export const ImageId = z.uuid();
export type ImageId = z.infer<typeof ImageId>;

export const ImageParams = z.object({ id: ImageId });
export type ImageParams = z.infer<typeof ImageParams>;

/** What uploading a photo answers: the stored image, to attach to a dish or a step. */
export const UploadedImage = z.object({ id: ImageId });
export type UploadedImage = z.infer<typeof UploadedImage>;

/** The image types a cook can upload. */
export const UPLOAD_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'] as const;
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

/** A photo for something being created: one the cook uploaded, or one a recipe page shows, saved when it is created. */
export const ImageSource = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('stored'), id: ImageId }),
  z.object({ kind: z.literal('url'), url: z.url({ protocol: /^https?$/ }).max(2000) }),
]);
export type ImageSource = z.infer<typeof ImageSource>;

/** Where the API serves a stored image. */
export const imagePath = (id: string): string => `/api/images/${id}`;
