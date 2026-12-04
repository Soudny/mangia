import { lookup as dnsLookup, type LookupAddress } from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { MAX_IMAGE_BYTES } from './image-processing.js';

const TIMEOUT_MS = 15_000;
const MAX_REDIRECTS = 3;

/** Addresses a server-side fetch must never reach: loopback, private networks, link-local (cloud metadata) and the like. */
const BLOCKED = new BlockList();
for (const [network, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['224.0.0.0', 3],
] as const) {
  BLOCKED.addSubnet(network, prefix, 'ipv4');
}
for (const [network, prefix] of [
  ['::', 127],
  ['64:ff9b::', 96],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
] as const) {
  BLOCKED.addSubnet(network, prefix, 'ipv6');
}

/** An IPv4-mapped IPv6 address (::ffff:127.0.0.1) as the IPv4 address it is; a BlockList rule for the mapped range would match every IPv4 address. */
const unmapped = (address: string): string => /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address)?.[1] ?? address;

export const isPublicAddress = (address: string): boolean => {
  const plain = unmapped(address);
  const family = isIP(plain);
  if (family === 0) return false;
  if (family === 6 && /^::ffff:/i.test(plain)) return false;
  return !BLOCKED.check(plain, family === 4 ? 'ipv4' : 'ipv6');
};

/** Resolves like the default lookup, but refuses a host that resolves to an address that is not public. */
const publicLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (error, addresses: LookupAddress[]) => {
    if (error) {
      callback(error, '', 0);
      return;
    }
    const allowed = addresses.filter((entry) => isPublicAddress(entry.address));
    if (allowed.length === 0 || allowed.length !== addresses.length) {
      callback(new Error(`${hostname} is not a public address`), '', 0);
      return;
    }
    if (options.all) {
      (callback as unknown as (error: null, addresses: LookupAddress[]) => void)(null, allowed);
      return;
    }
    const [first] = allowed;
    callback(null, first?.address ?? '', first?.family ?? 4);
  });
};

type Response = { status: number; location: string | null; contentType: string; body: Buffer };

type Wanted = { accept: string; maxBytes: number };

function request(url: URL, { accept, maxBytes }: Wanted): Promise<Response> {
  const client = url.protocol === 'https:' ? https : http;
  return new Promise((resolve, reject) => {
    const req = client.get(
      url,
      { lookup: publicLookup, timeout: TIMEOUT_MS, headers: { accept, 'user-agent': 'Mozilla/5.0 (compatible; Mangia recipe import)' } },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400) {
          res.resume();
          resolve({ status, location: res.headers.location ?? null, contentType: '', body: Buffer.alloc(0) });
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        res.on('data', (chunk: Buffer) => {
          size += chunk.length;
          if (size > maxBytes) {
            req.destroy(new Error('Response is too large'));
            return;
          }
          chunks.push(chunk);
        });
        res.on('end', () => {
          resolve({ status, location: null, contentType: res.headers['content-type'] ?? '', body: Buffer.concat(chunks) });
        });
        res.on('error', reject);
      },
    );
    req.on('timeout', () => req.destroy(new Error('Image request timed out')));
    req.on('error', reject);
  });
}

const isWebUrl = (url: URL) => url.protocol === 'http:' || url.protocol === 'https:';

/** Fetches from public http(s) addresses only, following a few redirects; null when it cannot be had or is not wanted. */
async function fetchPublic(address: string, wanted: Wanted & { type: (contentType: string) => boolean }): Promise<Buffer | null> {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return null;
  }
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (!isWebUrl(url)) return null;
      const response = await request(url, wanted);
      if (response.location !== null) {
        url = new URL(response.location, url);
        continue;
      }
      if (response.status !== 200 || !wanted.type(response.contentType.toLowerCase())) return null;
      return response.body;
    }
    return null;
  } catch {
    return null;
  }
}

/** Downloads an image a recipe page shows. Answers null when it is not there, too large or not an image. */
export const fetchRemoteImage = (address: string): Promise<Buffer | null> =>
  fetchPublic(address, { accept: 'image/*', maxBytes: MAX_IMAGE_BYTES, type: (type) => type.startsWith('image/') });

const MAX_PAGE_BYTES = 5 * 1024 * 1024;

/** Downloads a web page's HTML, to find the photos it shows. Answers null when it cannot be had. */
export async function fetchPublicPage(address: string): Promise<string | null> {
  const body = await fetchPublic(address, {
    accept: 'text/html,application/xhtml+xml',
    maxBytes: MAX_PAGE_BYTES,
    type: (type) => type.includes('html'),
  });
  return body?.toString('utf8') ?? null;
}
