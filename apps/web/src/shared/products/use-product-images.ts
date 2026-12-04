import { useQuery } from '@tanstack/react-query';
import { MAX_IMAGE_EANS, ProductImages } from '@mangia/contracts/prices';
import { api, toQueryString } from '../api/api-client';
import { priceKeys } from '../api/query-keys';

const DAY = 24 * 60 * 60_000;

/** A photo URL per barcode: undefined while it is being looked up, null when the catalogue has none. */
export type ProductImageMap = Readonly<Record<string, string | null>>;

/** Photos of the products shown, looked up by barcode in an open product catalogue. */
export function useProductImages(eans: readonly string[]): ProductImageMap {
  const wanted = [...new Set(eans)].sort().slice(0, MAX_IMAGE_EANS);
  const query = useQuery({
    queryKey: priceKeys.images(wanted),
    queryFn: () => api.get(`/prices/images${toQueryString({ eans: wanted })}`, ProductImages),
    enabled: wanted.length > 0,
    staleTime: DAY,
    retry: false,
  });
  return query.data?.images ?? {};
}
