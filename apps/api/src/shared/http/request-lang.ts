import { AsyncLocalStorage } from 'node:async_hooks';
import type { NextFunction, Request, Response } from 'express';
import { DEFAULT_LANG, langFromHeader, type Lang } from '@mangia/contracts/common';

const storage = new AsyncLocalStorage<Lang>();

/**
 * The language of the request being served: what names are shown in (an ingredient's Croatian or English name) and
 * what a cook's new name is taken to be in. Croatian outside a request, such as in the sweeper.
 */
export const requestLang = (): Lang => storage.getStore() ?? DEFAULT_LANG;

/** Runs `work` as if serving a request in `lang` (tests, and work done for a cook outside a request). */
export const inLang = <T>(lang: Lang, work: () => T): T => storage.run(lang, work);

/**
 * Serves each request in the language its `Accept-Language` header asks for: the web app sends the language its UI
 * is in, and a guest's browser sends theirs.
 */
const serveInLang = (req: Request, _res: Response, next: NextFunction): void => {
  storage.run(langFromHeader(req.headers['accept-language']), next);
};

export const requestLangMiddleware = () => serveInLang;
