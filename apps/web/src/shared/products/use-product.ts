import { useQuery } from '@tanstack/react-query';
import { Product } from '@mangia/contracts/prices';
import { ApiError, api } from '../api/api-client';
import { priceKeys } from '../api/query-keys';

const NOT_FOUND = 404;

/** A product by barcode with its prices at the cook's stores: null when none of them sells it. */
export const useProduct = (ean: string) =>
  useQuery({
    queryKey: priceKeys.product(ean),
    queryFn: async () => {
      try {
        return await api.get(`/prices/products/${encodeURIComponent(ean)}`, Product);
      } catch (error) {
        if (error instanceof ApiError && error.status === NOT_FOUND) return null;
        throw error;
      }
    },
  });
