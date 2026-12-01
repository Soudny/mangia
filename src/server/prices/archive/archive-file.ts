import { createWriteStream } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http, { type IncomingMessage } from 'node:http';
import https from 'node:https';
import type { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import yauzl from 'yauzl';
import { z } from 'zod';

/** One entry of the Cijene archive list. */
export interface ArchiveInfo {
  date: string;
  url: string;
  updated: string | null;
}

const listSchema = z.object({
  archives: z.array(
    z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      url: z.string().url(),
      updated: z.string().nullish(),
    }),
  ),
});

/** Fetches the archive list and returns the newest archive, or null when the list is empty. */
export async function latestArchive(listUrl: string, fetchImpl: typeof fetch = fetch): Promise<ArchiveInfo | null> {
  const res = await fetchImpl(listUrl, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`Archive list answered ${res.status}`);
  const parsed = listSchema.safeParse(await res.json());
  if (!parsed.success) throw new Error('Archive list has an unexpected shape');
  const newest = [...parsed.data.archives].sort((a, b) => b.date.localeCompare(a.date))[0];
  return newest ? { date: newest.date, url: newest.url, updated: newest.updated ?? null } : null;
}

/**
 * Downloads a URL into a new temporary directory. Call the returned cleanup when done.
 *
 * Uses node:http(s) rather than fetch: streaming a few hundred MB through fetch has crashed the
 * process with an internal undici assertion, which would take the web server down with it.
 */
export async function downloadToTemp(url: string): Promise<{ path: string; cleanup: () => Promise<void> }> {
  const dir = await mkdtemp(join(tmpdir(), 'mangia-prices-'));
  const cleanup = () => rm(dir, { recursive: true, force: true });
  try {
    const path = join(dir, 'archive.zip');
    const body = await openDownload(url, 5);
    await pipeline(body, createWriteStream(path), { signal: AbortSignal.timeout(30 * 60_000) });
    return { path, cleanup };
  } catch (err) {
    await cleanup();
    throw err;
  }
}

function openDownload(url: string, redirectsLeft: number): Promise<IncomingMessage> {
  return new Promise((resolve, reject) => {
    const get = url.startsWith('https:') ? https.get : http.get;
    const req = get(url, { timeout: 60_000 }, (res) => {
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400 && res.headers.location && redirectsLeft > 0) {
        res.resume();
        resolve(openDownload(new URL(res.headers.location, url).toString(), redirectsLeft - 1));
      } else if (status !== 200) {
        res.resume();
        reject(new Error(`Archive download answered ${status}`));
      } else {
        resolve(res);
      }
    });
    req.on('timeout', () => req.destroy(new Error('Archive download timed out')));
    req.on('error', reject);
  });
}

/** A zip file opened for reading individual entries by name. */
export class ZipReader {
  private constructor(
    private readonly zip: yauzl.ZipFile,
    private readonly entries: Map<string, yauzl.Entry>,
  ) {}

  static open(path: string): Promise<ZipReader> {
    return new Promise((resolve, reject) => {
      yauzl.open(path, { lazyEntries: true, autoClose: false }, (err, zip) => {
        if (err || !zip) return reject(err ?? new Error('Could not open the archive'));
        const entries = new Map<string, yauzl.Entry>();
        zip.on('entry', (entry: yauzl.Entry) => {
          if (!entry.fileName.endsWith('/')) entries.set(entry.fileName, entry);
          zip.readEntry();
        });
        zip.once('end', () => resolve(new ZipReader(zip, entries)));
        zip.once('error', reject);
        zip.readEntry();
      });
    });
  }

  get names(): string[] {
    return [...this.entries.keys()];
  }

  has(name: string): boolean {
    return this.entries.has(name);
  }

  stream(name: string): Promise<Readable> {
    const entry = this.entries.get(name);
    if (!entry) return Promise.reject(new Error(`${name} is not in the archive`));
    return new Promise((resolve, reject) => {
      this.zip.openReadStream(entry, (err, stream) => (err || !stream ? reject(err ?? new Error(`Could not read ${name}`)) : resolve(stream)));
    });
  }

  close(): void {
    this.zip.close();
  }
}
