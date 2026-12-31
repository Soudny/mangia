import { useQueries, type UseQueryResult } from '@tanstack/react-query';
import { MAX_IMAGE_EANS, ProductImages } from '@mangia/contracts/prices';
import { api, toQueryString } from '../api/api-client';
import { priceKeys } from '../api/query-keys';

const DAY = 24 * 60 * 60_000;

/** A photo URL per barcode: undefined while it is being looked up, null when the catalogue has none. */
export type ProductImageMap = Readonly<Record<string, string | null>>;

const mergeImages = (results: UseQueryResult<ProductImages>[]): ProductImageMap =>
  Object.fromEntries(results.flatMap((result) => Object.entries(result.data?.images ?? {})));

/** Photos of the products shown, looked up by barcode in an open product catalogue, so many at a time. */
export function useProductImages(eans: readonly string[]): ProductImageMap {
  const wanted = [...new Set(eans)].sort();
  const batches = Array.from({ length: Math.ceil(wanted.length / MAX_IMAGE_EANS) }, (_, index) =>
    wanted.slice(index * MAX_IMAGE_EANS, (index + 1) * MAX_IMAGE_EANS),
  );
  return useQueries({
    queries: batches.map((batch) => ({
      queryKey: priceKeys.images(batch),
      queryFn: () => api.get(`/prices/images${toQueryString({ eans: batch })}`, ProductImages),
      staleTime: DAY,
      retry: false,
    })),
    combine: mergeImages,
  });
}
