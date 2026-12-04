import { describe, expect, it, vi } from 'vitest';
import { ImageUnreadableError } from '../../../../shared/errors/app-error.js';
import type { ImageSaver } from '../../../../shared/images/image-saver.js';
import { UploadImage, UploadImageHandler } from './upload-image.handler.js';

describe('UploadImageHandler', () => {
  const saver = { save: vi.fn().mockResolvedValue('new-id') };
  const handler = new UploadImageHandler(saver as unknown as ImageSaver);

  it('saves the photo for the cook', async () => {
    const bytes = Buffer.from('photo');

    expect(await handler.execute(new UploadImage('user-1', bytes))).toEqual({ id: 'new-id' });
    expect(saver.save).toHaveBeenCalledWith('user-1', bytes);
  });

  it('refuses a body that was not sent as a photo', async () => {
    await expect(handler.execute(new UploadImage('user-1', { not: 'a photo' }))).rejects.toBeInstanceOf(ImageUnreadableError);
  });
});
