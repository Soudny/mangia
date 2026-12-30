import type { ErrorCode, StillUsedBy, ValidationIssue } from '@mangia/contracts/common';

type ErrorDetails = {
  params?: Record<string, string>;
  issues?: ValidationIssue[];
  cause?: unknown;
};

export abstract class AppError extends Error {
  abstract readonly status: number;
  readonly params: Record<string, string> | undefined;
  readonly issues: ValidationIssue[] | undefined;

  constructor(
    readonly code: ErrorCode,
    message: string,
    details: ErrorDetails = {},
  ) {
    super(message, { cause: details.cause });
    this.name = new.target.name;
    this.params = details.params;
    this.issues = details.issues;
  }
}

export class ValidationError extends AppError {
  readonly status = 400;

  static invalidInput(issues?: ValidationIssue[]): ValidationError {
    return new ValidationError('invalid_input', 'Invalid input', issues ? { issues } : {});
  }
}

export class UnauthorizedError extends AppError {
  readonly status = 401;

  constructor() {
    super('unauthorized', 'Please sign in');
  }
}

export class ForbiddenError extends AppError {
  readonly status = 403;
}

export class NotFoundError extends AppError {
  readonly status = 404;

  constructor(what: string) {
    super('not_found', `${what} not found`);
  }
}

export class ConflictError extends AppError {
  readonly status = 409;

  static stillUsedBy(thing: StillUsedBy | null, cause?: unknown): ConflictError {
    return new ConflictError('still_used', 'This is still used by something else', thing ? { params: { thing }, cause } : { cause });
  }

  static alreadyExists(cause?: unknown): ConflictError {
    return new ConflictError('already_exists', 'That already exists', { cause });
  }
}

export class TooManyRequestsError extends AppError {
  readonly status = 429;
}

export class PricesNotSetUpError extends AppError {
  readonly status = 503;

  constructor() {
    super('prices_not_set_up', 'Price lookup is not set up');
  }
}

export class PricesUnavailableError extends AppError {
  readonly status = 502;

  constructor(message = 'Store prices are unavailable right now', cause?: unknown) {
    super('prices_unavailable', message, { cause });
  }
}

export class RecipeImportNotSetUpError extends AppError {
  readonly status = 503;

  constructor() {
    super('recipe_import_not_set_up', 'Reading recipes is not set up');
  }
}

export class RecipeImportUnavailableError extends AppError {
  readonly status = 502;

  constructor(cause?: unknown) {
    super('recipe_import_unavailable', 'Reading recipes is unavailable right now', { cause });
  }
}

export class RecipeNotFoundError extends AppError {
  readonly status = 422;

  constructor(reason: string) {
    super('recipe_not_found', 'No recipe found in that source', { params: { reason } });
  }
}

/** The cook asked for a change to a recipe that asks for none, or is too unclear to make; `reason` tells them why. */
export class RecipeNotChangedError extends AppError {
  readonly status = 422;

  constructor(reason: string) {
    super('recipe_not_changed', 'The recipe was not changed', { params: { reason } });
  }
}

export class ImagesNotSetUpError extends AppError {
  readonly status = 503;

  constructor() {
    super('images_not_set_up', 'Photo storage is not set up');
  }
}

export class ImagesUnavailableError extends AppError {
  readonly status = 502;

  constructor(cause?: unknown) {
    super('images_unavailable', 'Photo storage is unavailable right now', { cause });
  }
}

export class ImageUnreadableError extends AppError {
  readonly status = 422;

  constructor(cause?: unknown) {
    super('image_unreadable', 'That is not a photo that can be read', { cause });
  }
}
