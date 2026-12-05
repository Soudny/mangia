import { describe, expect, it } from 'vitest';
import { sourceKey } from './source-link.js';

describe('sourceKey', () => {
  it('ignores how a page link was copied', () => {
    const key = sourceKey('https://www.example.com/recipes/pesto/');
    // eslint-disable-next-line unicorn/prefer-https -- the same page over plain http is still the same link
    expect(sourceKey('http://example.com/recipes/pesto')).toBe(key);
    expect(sourceKey('https://example.com/recipes/pesto?utm_source=x&fbclid=y#comments')).toBe(key);
    expect(sourceKey('https://m.example.com/recipes/pesto')).toBe(key);
  });

  it('keeps the parameters that pick what the page shows, in any order', () => {
    expect(sourceKey('https://example.com/r?id=2&lang=hr')).toBe(sourceKey('https://example.com/r?lang=hr&id=2'));
    expect(sourceKey('https://example.com/r?id=2')).not.toBe(sourceKey('https://example.com/r?id=3'));
  });

  it('knows a YouTube video by its id', () => {
    const key = sourceKey('https://www.youtube.com/watch?v=abc123&t=30s');
    expect(key).toBe('youtube:abc123');
    expect(sourceKey('https://youtu.be/abc123?si=xyz')).toBe(key);
    expect(sourceKey('https://youtube.com/shorts/abc123')).toBe(key);
  });

  it('is null for what is not a link', () => {
    expect(sourceKey('not a link')).toBeNull();
  });
});
