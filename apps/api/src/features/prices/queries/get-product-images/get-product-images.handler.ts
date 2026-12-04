import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { ProductImages } from '@mangia/contracts/prices';
import { ProductImageSource } from '../../images/product-image-source.js';

export class GetProductImages extends Query<ProductImages> {
  constructor(readonly eans: readonly string[]) {
    super();
  }
}

/** The photos of store products, by barcode, from an open product catalogue. */
@QueryHandler(GetProductImages)
export class GetProductImagesHandler implements IQueryHandler<GetProductImages, ProductImages> {
  constructor(private readonly images: ProductImageSource) {}

  async execute({ eans }: GetProductImages): Promise<ProductImages> {
    return { images: Object.fromEntries(await this.images.imagesOf(eans)) };
  }
}
