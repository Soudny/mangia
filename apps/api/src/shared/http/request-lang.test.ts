import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it } from 'vitest';
import { inLang, requestLang, requestLangMiddleware } from './request-lang.js';

const serve = (acceptLanguage: string | undefined) =>
  new Promise((resolve) => {
    const req = { headers: { 'accept-language': acceptLanguage } } as unknown as Request;
    requestLangMiddleware()(
      req,
      {} as Response,
      (() => {
        setTimeout(() => {
          resolve(requestLang());
        }, 0);
      }) as NextFunction,
    );
  });

describe('requestLang', () => {
  it('is the language the request asks for, kept through its async work', async () => {
    expect(await serve('en-GB,en;q=0.9')).toBe('en');
    expect(await serve('hr')).toBe('hr');
    expect(await serve(undefined)).toBe('hr');
  });

  it('is Croatian outside a request, and what `inLang` says inside it', () => {
    expect(requestLang()).toBe('hr');
    expect(inLang('en', requestLang)).toBe('en');
  });
});
