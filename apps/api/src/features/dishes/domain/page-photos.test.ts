import { describe, expect, it } from 'vitest';
import { pagePhotos, videoThumbnail } from './page-photos.js';

const PAGE = 'https://recipes.example.com/pasta/';

const withJsonLd = (data: unknown, head = '') =>
  `<html><head>${head}<script type="application/ld+json">${JSON.stringify(data)}</script></head><body></body></html>`;

describe('pagePhotos', () => {
  it("reads the recipe's photo and its steps' photos, in sections too", () => {
    const html = withJsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebPage', image: 'https://recipes.example.com/banner.jpg' },
        {
          '@type': ['Recipe'],
          image: [{ '@type': 'ImageObject', url: '/img/pasta.jpg' }],
          recipeInstructions: [
            { '@type': 'HowToStep', text: 'Boil the pasta.', image: 'https://cdn.example.com/boil.jpg' },
            { '@type': 'HowToStep', text: 'No photo.' },
            {
              '@type': 'HowToSection',
              itemListElement: [{ '@type': 'HowToStep', name: 'Toss &amp; serve', image: { url: 'https://cdn.example.com/toss.jpg' } }],
            },
          ],
        },
      ],
    });

    expect(pagePhotos(html, PAGE)).toEqual({
      dish: 'https://recipes.example.com/img/pasta.jpg',
      steps: [
        { text: 'Boil the pasta.', imageUrl: 'https://cdn.example.com/boil.jpg' },
        { text: 'Toss & serve', imageUrl: 'https://cdn.example.com/toss.jpg' },
      ],
    });
  });

  it('falls back to the sharing image, and ignores broken data and other schemes', () => {
    const html = `<meta content="https://cdn.example.com/og.jpg?a=1&amp;b=2" property="og:image"><script type="application/ld+json">{broken</script>`;
    expect(pagePhotos(html, PAGE)).toEqual({ dish: 'https://cdn.example.com/og.jpg?a=1&b=2', steps: [] });
    expect(pagePhotos(withJsonLd({ '@type': 'Recipe', image: 'javascript:alert(1)' }), PAGE).dish).toBeNull();
    expect(pagePhotos('<p>No photos</p>', PAGE)).toEqual({ dish: null, steps: [] });
  });
});

describe('videoThumbnail', () => {
  it("finds a YouTube video's thumbnail", () => {
    expect(videoThumbnail('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/sddefault.jpg');
    expect(videoThumbnail('https://youtu.be/dQw4w9WgXcQ?t=3')).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/sddefault.jpg');
    expect(videoThumbnail('https://www.youtube.com/shorts/abcDEF12345')).toBe('https://i.ytimg.com/vi/abcDEF12345/sddefault.jpg');
    expect(videoThumbnail('https://www.tiktok.com/@cook/video/1')).toBeNull();
  });
});
