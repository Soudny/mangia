import type { z } from 'zod';
import { ApiErrorBody, type ErrorCode, type ValidationIssue } from '@mangia/contracts/common';
import { requestLang } from './request-lang';

export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly params: Record<string, string>;
  readonly issues: ValidationIssue[];

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code;
    this.params = body.params ?? {};
    this.issues = body.issues ?? [];
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const NO_CONTENT = 204;

const readJson = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  return text ? (JSON.parse(text) as unknown) : undefined;
};

const toApiError = (response: Response, data: unknown): ApiError => {
  const parsed = ApiErrorBody.safeParse(data);
  return new ApiError(response.status, parsed.success ? parsed.data : { code: 'internal', message: response.statusText });
};

async function send(method: Method, path: string, body?: unknown): Promise<unknown> {
  const response = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: { 'Accept-Language': requestLang(), ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === NO_CONTENT) return undefined;
  const data = await readJson(response);
  if (!response.ok) throw toApiError(response, data);
  return data;
}

/** Sends a file as the bare request body, typed as itself (photo uploads). */
async function sendFile(path: string, file: Blob): Promise<unknown> {
  const response = await fetch(`/api${path}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Accept-Language': requestLang(), 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  });
  const data = await readJson(response);
  if (!response.ok) throw toApiError(response, data);
  return data;
}

export const api = {
  get: async <Schema extends z.ZodType>(path: string, schema: Schema): Promise<z.output<Schema>> => schema.parse(await send('GET', path)),
  post: async <Schema extends z.ZodType>(path: string, body: unknown, schema: Schema): Promise<z.output<Schema>> =>
    schema.parse(await send('POST', path, body)),
  put: async <Schema extends z.ZodType>(path: string, body: unknown, schema: Schema): Promise<z.output<Schema>> =>
    schema.parse(await send('PUT', path, body)),
  upload: async <Schema extends z.ZodType>(path: string, file: Blob, schema: Schema): Promise<z.output<Schema>> =>
    schema.parse(await sendFile(path, file)),
  command: async (method: Exclude<Method, 'GET'>, path: string, body?: unknown): Promise<void> => {
    await send(method, path, body ?? (method === 'DELETE' ? undefined : {}));
  },
};

export const toQueryString = (params: Record<string, string | number | readonly (string | number)[] | undefined>): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    search.set(key, Array.isArray(value) ? value.join(',') : String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
};
