import { describe, expect, it, vi } from 'vitest';
import { SupadataTranscripts } from './supadata-transcripts.js';

const VIDEO = 'https://www.youtube.com/watch?v=abc';

const transcriptsAnswering = (...responses: Response[]) => {
  const fetch = vi.fn<typeof globalThis.fetch>();
  for (const response of responses) fetch.mockResolvedValueOnce(response);
  const transcripts = new SupadataTranscripts({ apiKey: 'key', fetch, sleep: () => Promise.resolve(), pollIntervalMs: 1000 });
  return { fetch, transcripts };
};

describe('SupadataTranscripts', () => {
  it('asks for a plain-text transcript of the video', async () => {
    const { fetch, transcripts } = transcriptsAnswering(
      Response.json({ content: ' Crack two eggs. ', lang: 'en', availableLangs: ['en'] }),
    );

    expect(await transcripts.get(VIDEO)).toBe('Crack two eggs.');
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe('https://api.supadata.ai/v1/transcript?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Dabc&text=true&mode=auto');
    expect(init?.headers).toEqual({ 'x-api-key': 'key' });
  });

  it('waits for a transcript that is still being made', async () => {
    const { fetch, transcripts } = transcriptsAnswering(
      Response.json({ jobId: 'job 1' }, { status: 202 }),
      Response.json({ status: 'active' }),
      Response.json({ status: 'completed', content: 'Fry the chicken.' }),
    );

    expect(await transcripts.get(VIDEO)).toBe('Fry the chicken.');
    expect(fetch.mock.calls[1]?.[0]).toBe('https://api.supadata.ai/v1/transcript/job%201');
  });

  it('answers null when the video has no transcript', async () => {
    const { transcripts } = transcriptsAnswering(Response.json({ error: 'transcript-unavailable' }, { status: 206 }));

    expect(await transcripts.get(VIDEO)).toBeNull();
  });

  it('answers null when the service fails, so the page can still be read', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockRejectedValue(new Error('timeout'));
    const transcripts = new SupadataTranscripts({ apiKey: 'key', fetch });

    expect(await transcripts.get(VIDEO)).toBeNull();
  });

  it('does not call the service without a key', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>();
    const transcripts = new SupadataTranscripts({ apiKey: undefined, fetch });

    expect(await transcripts.get(VIDEO)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
