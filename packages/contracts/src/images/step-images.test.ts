import { describe, expect, it } from 'vitest';
import { replaceImages, splitImages, storedImageIds, withoutImage, withStepImage } from './step-images.js';

const ID = '0f8fad5b-d9cb-469f-a165-70867728950e';
const OTHER = '7c9e6679-7425-40de-944b-e07fc1f90ae7';

describe('splitImages', () => {
  it('takes stored and linked photos out of a step', () => {
    expect(splitImages(`Fold the dough. ![](image:${ID}) ![step 2](https://example.com/a.jpg)`)).toEqual({
      text: 'Fold the dough.',
      images: [
        { kind: 'stored', id: ID },
        { kind: 'url', url: 'https://example.com/a.jpg' },
      ],
    });
    expect(splitImages('No photo here, ![] or (image:x).')).toEqual({ text: 'No photo here, ![] or (image:x).', images: [] });
  });
});

describe('withStepImage and withoutImage', () => {
  const method = '1. Boil.\nA note.\n2. Toss.';

  it('adds a photo to the end of a numbered step, and takes it out again', () => {
    const added = withStepImage(method, 1, { kind: 'stored', id: ID });
    expect(added).toBe(`1. Boil.\nA note.\n2. Toss. ![](image:${ID})`);
    expect(storedImageIds(added)).toEqual([ID]);
    expect(withoutImage(added, ID)).toBe(method);
    expect(withStepImage(method, 5, { kind: 'stored', id: ID })).toBe(method);
  });
});

describe('replaceImages', () => {
  it('swaps linked photos for stored ones and drops the ones it cannot keep', () => {
    const method = `1. Boil. ![](https://example.com/a.jpg)\n2. Toss. ![](https://example.com/b.jpg) ![](image:${OTHER})`;
    const replaced = replaceImages(method, (source) => {
      if (source.kind === 'stored') return source;
      return source.url.endsWith('a.jpg') ? { kind: 'stored', id: ID } : null;
    });
    expect(replaced).toBe(`1. Boil. ![](image:${ID})\n2. Toss. ![](image:${OTHER})`);
  });
});
