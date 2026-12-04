import { isIP } from 'node:net';
import type { NextFunction, Request, Response } from 'express';

/** A request with the client's address as the app works it out (see `clientIpMiddleware`). */
export type ClientIpRequest = Request & { clientIp?: string };

/**
 * The client's address from a header the platform's edge sets and clients cannot forge (on Render, Cloudflare's
 * `cf-connecting-ip`). Null when the header is missing or not one address, so the caller falls back to Express.
 */
export function ipFromHeader(value: string | string[] | undefined): string | null {
  const ip = (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
  return isIP(ip) === 0 ? null : ip;
}

/**
 * Works out each request's client address once: from `header` when set (CLIENT_IP_HEADER), otherwise from Express
 * (`req.ip`, which honours TRUST_PROXY). Better Auth is told to read the same header, so both rate limits agree.
 */
export function clientIpMiddleware(header: string | null) {
  return (req: ClientIpRequest, _res: Response, next: NextFunction): void => {
    req.clientIp = (header ? ipFromHeader(req.headers[header]) : null) ?? req.ip;
    next();
  };
}
