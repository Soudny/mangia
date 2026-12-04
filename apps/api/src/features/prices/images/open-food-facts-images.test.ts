import { describe, expect, it, vi } from 'vitest';
import { OpenFoodFactsImages } from './open-food-facts-images.js';

const json = (body: unknown, status = 200) => Response.json(body, { status });
const PHOTO = 'https://images.openfoodfacts.org/images/products/385/front_hr.200.jpg';

describe('OpenFoodFactsImages', () => {
  it('answers each barcode with its photo or null, asking once per barcode', async () => {
    const fetcher = vi.fn((url: string, _init?: RequestInit) =>
      Promise.resolve(
        url.includes('3850000000001')
          ? json({ status: 1, product: { image_front_small_url: PHOTO } })
          : json({ status: 0, status_verbose: 'product not found' }),
      ),
    );
    const images = new OpenFoodFactsImages(fetcher as unknown as typeof fetch);

    const first = await images.imagesOf(['3850000000001', '3850000000002']);
    const again = await images.imagesOf(['3850000000001', '3850000000002']);

    expect(first).toEqual(
      new Map([
        ['3850000000001', PHOTO],
        ['3850000000002', null],
      ]),
    );
    expect(again).toEqual(first);
    expect(fetcher).toHaveBeenCalledTimes(2);
    const headers = fetcher.mock.calls[0]?.[1]?.headers as Record<string, string> | undefined;
    expect(headers?.['User-Agent']).toContain('Mangia');
  });

  it('answers null for a failed lookup and tries it again next time', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(json({}, 503))
      .mockResolvedValueOnce(json({ status: 1, product: { image_front_url: PHOTO } }));
    const images = new OpenFoodFactsImages(fetcher);

    expect(await images.imagesOf(['3850000000003'])).toEqual(new Map([['3850000000003', null]]));
    expect(await images.imagesOf(['3850000000003'])).toEqual(new Map([['3850000000003', PHOTO]]));
  });
});
