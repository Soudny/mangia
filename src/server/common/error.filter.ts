import { ArgumentsHost, Catch, HttpException, HttpStatus, Logger, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { ZodError } from 'zod';
import { CijeneApiError, PriceLookupNotConfiguredError } from '../prices/cijene.client.js';
import { describeReferencingTable, findPgError } from './pg-errors.js';

interface ErrorBody {
  statusCode: number;
  message: string;
  issues?: { path: string; message: string }[];
}

/** Maps every error to a JSON body. Postgres constraint errors become readable 409s. */
@Catch()
export class AllErrorsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const body = this.toBody(exception);
    if (body.statusCode >= 500) {
      this.logger.error(exception instanceof Error ? (exception.stack ?? exception.message) : String(exception));
    }
    if (res.headersSent) return;
    res.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown): ErrorBody {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === 'string') return { statusCode: exception.getStatus(), message: response };
      const r = response as { message?: unknown; issues?: ErrorBody['issues'] };
      const message = Array.isArray(r.message) ? r.message.join(', ') : String(r.message ?? exception.message);
      return { statusCode: exception.getStatus(), message, ...(r.issues ? { issues: r.issues } : {}) };
    }
    if (exception instanceof ZodError) {
      return { statusCode: HttpStatus.BAD_REQUEST, message: 'Invalid input', issues: zodIssues(exception) };
    }
    if (exception instanceof PriceLookupNotConfiguredError) {
      return { statusCode: HttpStatus.SERVICE_UNAVAILABLE, message: 'Price lookup is not set up' };
    }
    if (exception instanceof CijeneApiError) {
      return { statusCode: HttpStatus.BAD_GATEWAY, message: 'Store prices are unavailable right now' };
    }
    const pg = findPgError(exception);
    if (pg?.code === '23503') {
      const by = describeReferencingTable(pg.detail);
      return {
        statusCode: HttpStatus.CONFLICT,
        message: by ? `This is still used by ${by}` : 'This is still used by something else',
      };
    }
    if (pg?.code === '23505') {
      return { statusCode: HttpStatus.CONFLICT, message: 'That already exists' };
    }
    if (pg?.code === '22P02' || pg?.code === '23502' || pg?.code === '23514') {
      return { statusCode: HttpStatus.BAD_REQUEST, message: 'Invalid input' };
    }
    return { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, message: 'Something went wrong' };
  }
}

export function zodIssues(error: ZodError): { path: string; message: string }[] {
  return error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
}
