import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { NotFoundError } from '../../../../shared/errors/app-error.js';
import { ImageStore, type StoredImage } from '../../../../shared/images/image-store.js';
import { imageKey } from '../../../../shared/images/images.repository.js';

export class GetImage extends Query<StoredImage> {
  constructor(readonly id: string) {
    super();
  }
}

@QueryHandler(GetImage)
export class GetImageHandler implements IQueryHandler<GetImage, StoredImage> {
  constructor(private readonly store: ImageStore) {}

  async execute({ id }: GetImage): Promise<StoredImage> {
    const image = await this.store.get(imageKey(id));
    if (!image) throw new NotFoundError('Image');
    return image;
  }
}
