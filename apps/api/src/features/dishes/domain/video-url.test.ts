import { describe, expect, it } from 'vitest';
import { isVideoUrl } from './video-url.js';

describe('isVideoUrl', () => {
  it.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/dQw4w9WgXcQ?si=abc',
    'https://www.youtube.com/shorts/abc123',
    'https://www.tiktok.com/@cook/video/7300000000000000000',
    'https://vm.tiktok.com/ZMabc123/',
    'https://www.instagram.com/reel/Cabc123/',
    'https://www.facebook.com/watch/?v=123',
    'https://fb.watch/abc123/',
  ])('recognises a video at %s', (url) => {
    expect(isVideoUrl(url)).toBe(true);
  });

  it.each([
    'https://www.thecookingguy.com/recipes/air-fried-chicken',
    'https://www.youtube.com/@thecookingguy',
    'https://www.youtube.com/',
    'https://www.instagram.com/thecookingguy/',
    'https://notyoutube.com/watch?v=x',
    'not a url',
  ])('treats %s as not a video', (url) => {
    expect(isVideoUrl(url)).toBe(false);
  });
});
