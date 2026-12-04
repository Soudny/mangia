import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { clientIpMiddleware, ipFromHeader, type ClientIpRequest } from './client-ip.js';

const request = (headers: Record<string, string>, ip = '10.0.0.1') => ({ headers, ip }) as unknown as ClientIpRequest;

describe('ipFromHeader', () => {
  it('takes one address and nothing else', () => {
    expect(ipFromHeader(' 86.33.59.153 ')).toBe('86.33.59.153');
    expect(ipFromHeader('2a02:8388::1')).toBe('2a02:8388::1');
    expect(ipFromHeader('1.2.3.4, 86.33.59.153')).toBeNull();
    expect(ipFromHeader('not an ip')).toBeNull();
    expect(ipFromHeader(undefined)).toBeNull();
  });
});

describe('clientIpMiddleware', () => {
  it("reads the edge's header, ignoring a forwarded-for a client made up", () => {
    const req = request({ 'cf-connecting-ip': '86.33.59.153', 'x-forwarded-for': '1.2.3.4, 86.33.59.153' });
    const next = vi.fn();

    clientIpMiddleware('cf-connecting-ip')(req as Request, {} as Response, next);

    expect(req.clientIp).toBe('86.33.59.153');
    expect(next).toHaveBeenCalled();
  });

  it("falls back to Express's address without the header, or without one set", () => {
    const missing = request({});
    clientIpMiddleware('cf-connecting-ip')(missing as Request, {} as Response, vi.fn());
    const unset = request({ 'cf-connecting-ip': '86.33.59.153' });
    clientIpMiddleware(null)(unset as Request, {} as Response, vi.fn());

    expect(missing.clientIp).toBe('10.0.0.1');
    expect(unset.clientIp).toBe('10.0.0.1');
  });
});
