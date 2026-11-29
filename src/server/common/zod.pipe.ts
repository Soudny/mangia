import { BadRequestException, type PipeTransform } from '@nestjs/common';
import type { z } from 'zod';
import { zodIssues } from './error.filter.js';

/** Validates a body, query or param with a zod schema from src/shared. */
export class ZodPipe<S extends z.ZodType> implements PipeTransform<unknown, z.infer<S>> {
  constructor(private readonly schema: S) {}

  transform(value: unknown): z.infer<S> {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({ message: 'Invalid input', issues: zodIssues(result.error) });
    }
    return result.data;
  }
}
