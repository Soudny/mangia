import { Catch, HttpException, HttpStatus, Logger, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { ZodError } from 'zod';
import type { ApiErrorBody, ErrorCode } from '@mangia/contracts/common';
import { AppError, ConflictError, ValidationError } from './app-error.js';
import { findPgError, referencingThing } from './pg-errors.js';

type MappedError = { status: number; body: ApiErrorBody };

const INVALID_INPUT_PG_CODES = new Set(['22P02', '23502', '23514']);

const HTTP_STATUS_CODES: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.UNAUTHORIZED]: 'unauthorized',
  [HttpStatus.NOT_FOUND]: 'not_found',
};

function fromAppError(error: AppError): MappedError {
  const body: ApiErrorBody = { code: error.code, message: error.message };
  if (error.params) body.params = error.params;
  if (error.issues) body.issues = error.issues;
  return { status: error.status, body };
}

function fromPgError(error: unknown): AppError | null {
  const pg = findPgError(error);
  if (pg?.code === '23503') return ConflictError.stillUsedBy(referencingThing(pg.detail), error);
  if (pg?.code === '23505') return ConflictError.alreadyExists(error);
  if (pg && INVALID_INPUT_PG_CODES.has(pg.code)) return ValidationError.invalidInput();
  return null;
}

function fromHttpException(error: HttpException): MappedError {
  const status = error.getStatus();
  const code = HTTP_STATUS_CODES[status] ?? (status < 500 ? 'invalid_input' : 'internal');
  return { status, body: { code, message: error.message } };
}

const internalError: MappedError = {
  status: HttpStatus.INTERNAL_SERVER_ERROR,
  body: { code: 'internal', message: 'Something went wrong' },
};

export function mapError(error: unknown): MappedError {
  if (error instanceof AppError) return fromAppError(error);
  if (error instanceof ZodError) {
    return fromAppError(
      ValidationError.invalidInput(error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }))),
    );
  }
  if (error instanceof HttpException) return fromHttpException(error);
  const fromPg = fromPgError(error);
  return fromPg ? fromAppError(fromPg) : internalError;
}

@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(error: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const { status, body } = mapError(error);
    if (status >= 500) this.logger.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
    if (response.headersSent) return;
    response.status(status).json(body);
  }
}
