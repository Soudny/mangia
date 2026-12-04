import { Command, CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { UploadedImage } from '@mangia/contracts/images';
import { ImageUnreadableError } from '../../../../shared/errors/app-error.js';
import { ImageSaver } from '../../../../shared/images/image-saver.js';

export class UploadImage extends Command<UploadedImage> {
  constructor(
    readonly userId: string,
    /** The request body: the photo's bytes when it was sent as an image type, anything else when it was not. */
    readonly bytes: unknown,
  ) {
    super();
  }
}

@CommandHandler(UploadImage)
export class UploadImageHandler implements ICommandHandler<UploadImage, UploadedImage> {
  constructor(private readonly saver: ImageSaver) {}

  async execute({ userId, bytes }: UploadImage): Promise<UploadedImage> {
    if (!Buffer.isBuffer(bytes)) throw new ImageUnreadableError();
    return { id: await this.saver.save(userId, bytes) };
  }
}
