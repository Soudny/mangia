import { describe, expect, it, vi } from 'vitest';
import { OpenFactsImages } from './open-facts-images.js';

const json = (body: unknown, status = 200) => Response.json(body, { status });
const PHOTO = 'https://images.openfoodfacts.org/images/products/385/front_hr.200.jpg';
const BEAUTY_PHOTO = 'https://images.openbeautyfacts.org/images/products/407/front_hr.200.jpg';
const NOT_FOUND = { status: 0, status_verbose: 'product not found' };

describe('OpenFactsImages', () => {
  it('answers each barcode with its photo or null, asking once per barcode and catalogue', async () => {
    const fetcher = vi.fn((url: string, _init?: RequestInit) =>
      Promise.resolve(url.includes('3850000000001') ? json({ status: 1, product: { image_front_small_url: PHOTO } }) : json(NOT_FOUND)),
    );
    const images = new OpenFactsImages(fetcher as unknown as typeof fetch);

    const first = await images.imagesOf(['3850000000001', '3850000000002']);
    const again = await images.imagesOf(['3850000000001', '3850000000002']);

    expect(first).toEqual(
      new Map([
        ['3850000000001', PHOTO],
        ['3850000000002', null],
      ]),
    );
    expect(again).toEqual(first);
    // The found one at Open Food Facts only; the unknown one at all three catalogues.
    expect(fetcher).toHaveBeenCalledTimes(4);
    const headers = fetcher.mock.calls[0]?.[1]?.headers as Record<string, string> | undefined;
    expect(headers?.['User-Agent']).toContain('Mangia');
  });

  it('falls back to the other catalogues when Open Food Facts has no photo', async () => {
    const answers: Record<string, () => Response> = {
      'world.openfoodfacts.org': () => json({ status: 1, product: {} }),
      'world.openbeautyfacts.org': () => json({ status: 1, product: { image_front_url: BEAUTY_PHOTO } }),
    };
    const fetcher = vi.fn((url: string) => Promise.resolve(answers[new URL(url).host]?.() ?? json({}, 404)));
    const images = new OpenFactsImages(fetcher as unknown as typeof fetch);

    expect(await images.imagesOf(['4070000000001'])).toEqual(new Map([['4070000000001', BEAUTY_PHOTO]]));
    expect(fetcher.mock.calls.map(([url]) => new URL(url).host)).toEqual(['world.openfoodfacts.org', 'world.openbeautyfacts.org']);
  });

  it('answers null for a failed lookup and tries it again next time', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(json({}, 503))
      .mockResolvedValueOnce(json(NOT_FOUND))
      .mockResolvedValueOnce(json(NOT_FOUND))
      .mockResolvedValueOnce(json({ status: 1, product: { image_front_url: PHOTO } }));
    const images = new OpenFactsImages(fetcher);

    expect(await images.imagesOf(['3850000000003'])).toEqual(new Map([['3850000000003', null]]));
    expect(await images.imagesOf(['3850000000003'])).toEqual(new Map([['3850000000003', PHOTO]]));
  });
});
