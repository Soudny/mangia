/** Finds a product's photo by its barcode. The Nest provider token is the class itself. */
export abstract class ProductImageSource {
  /** The photo URL of each barcode, or null when there is none or it could not be looked up. */
  abstract imagesOf(eans: readonly string[]): Promise<Map<string, string | null>>;
}
