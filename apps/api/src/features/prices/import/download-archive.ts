import { createWriteStream } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import http, { type IncomingMessage } from 'node:http';
import https from 'node:https';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';

export type DownloadedArchive = { path: string; cleanup: () => Promise<void> };

const MAX_REDIRECTS = 5;
const CONNECT_TIMEOUT_MS = 60_000;
const DOWNLOAD_TIMEOUT_MS = 30 * 60_000;
const OK = 200;

const isRedirect = (status: number): boolean => status >= 300 && status < 400;

function openDownload(url: string, redirectsLeft: number): Promise<IncomingMessage> {
  return new Promise((resolve, reject) => {
    const get = url.startsWith('https:') ? https.get : http.get;
    const request = get(url, { timeout: CONNECT_TIMEOUT_MS }, (response) => {
      const status = response.statusCode ?? 0;
      const { location } = response.headers;
      if (status === OK) {
        resolve(response);
        return;
      }
      response.resume();
      if (isRedirect(status) && location && redirectsLeft > 0) resolve(openDownload(new URL(location, url).toString(), redirectsLeft - 1));
      else reject(new Error(`Archive download answered ${status}`));
    });
    request.on('timeout', () => request.destroy(new Error('Archive download timed out')));
    request.on('error', reject);
  });
}

export async function downloadToTemp(url: string): Promise<DownloadedArchive> {
  const dir = await mkdtemp(join(tmpdir(), 'mangia-prices-'));
  const cleanup = () => rm(dir, { recursive: true, force: true });
  try {
    const path = join(dir, 'archive.zip');
    const body = await openDownload(url, MAX_REDIRECTS);
    await pipeline(body, createWriteStream(path), { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
    return { path, cleanup };
  } catch (error) {
    await cleanup();
    throw error;
  }
}
