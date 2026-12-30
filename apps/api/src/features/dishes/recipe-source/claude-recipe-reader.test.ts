import { describe, expect, it } from 'vitest';
import { NO_PAGE_PHOTOS } from '../domain/page-photos.js';
import { readerPrompt } from './claude-recipe-reader.js';

const source = { kind: 'text', text: 'Pancakes: flour, milk and eggs.', language: 'en' } as const;

describe('readerPrompt', () => {
  it("puts the cook's adjustments after the source, apart from it", () => {
    const prompt = readerPrompt({ ...source, adjustments: 'Half the sugar' }, null, NO_PAGE_PHOTOS);

    expect(prompt.indexOf('<adjustments>\nHalf the sugar\n</adjustments>')).toBeGreaterThan(prompt.indexOf('</source>'));
  });

  it('says nothing of adjustments when there are none', () => {
    expect(readerPrompt({ ...source, adjustments: '' }, null, NO_PAGE_PHOTOS)).not.toContain('adjustments');
  });
});
