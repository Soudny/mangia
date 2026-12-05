import { MAX_LINKED_PRODUCTS, type LinkedProduct } from '@mangia/contracts/ingredients';
import { productLabel, type Product } from '@mangia/contracts/prices';

const MAX_LABEL_LENGTH = 200;

/** A found product as an ingredient links it: by barcode, with the label to show. */
export const toLinkedProduct = (product: Product): LinkedProduct => ({
  ean: product.ean,
  label: productLabel(product).slice(0, MAX_LABEL_LENGTH),
});

export const canLinkMore = (products: readonly LinkedProduct[]): boolean => products.length < MAX_LINKED_PRODUCTS;

/** The products with this one added last, as an alternative (or as the preferred one when it is the first). */
export function withLinked(products: readonly LinkedProduct[], product: LinkedProduct): LinkedProduct[] {
  if (products.some((linked) => linked.ean === product.ean) || !canLinkMore(products)) return [...products];
  return [...products, product];
}

export const withoutLinked = (products: readonly LinkedProduct[], ean: string): LinkedProduct[] =>
  products.filter((product) => product.ean !== ean);

/** The products with this one moved first, as the one the cook prefers. */
export function preferring(products: readonly LinkedProduct[], ean: string): LinkedProduct[] {
  const preferred = products.find((product) => product.ean === ean);
  return preferred ? [preferred, ...withoutLinked(products, ean)] : [...products];
}
