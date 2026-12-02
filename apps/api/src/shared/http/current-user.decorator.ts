import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthedRequest, SessionUser } from '../auth/session-user.js';
import { UnauthorizedError } from '../errors/app-error.js';

const sessionUser = (context: ExecutionContext): SessionUser => {
  const { user } = context.switchToHttp().getRequest<AuthedRequest>();
  if (!user) throw new UnauthorizedError();
  return user;
};

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): SessionUser => sessionUser(context));

export const UserId = createParamDecorator((_data: unknown, context: ExecutionContext): string => sessionUser(context).id);

export const ClientIp = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => context.switchToHttp().getRequest<AuthedRequest>().ip ?? 'unknown',
);
