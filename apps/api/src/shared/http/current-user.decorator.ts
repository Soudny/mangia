import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthedRequest, SessionUser } from '../auth/session-user.js';
import { UnauthorizedError } from '../errors/app-error.js';
import type { ClientIpRequest } from './client-ip.js';

const sessionUser = (context: ExecutionContext): SessionUser => {
  const { user } = context.switchToHttp().getRequest<AuthedRequest>();
  if (!user) throw new UnauthorizedError();
  return user;
};

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): SessionUser => sessionUser(context));

export const UserId = createParamDecorator((_data: unknown, context: ExecutionContext): string => sessionUser(context).id);

/** The signed-in cook's id on a public route, or null for a guest. */
export const OptionalUserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string | null => context.switchToHttp().getRequest<AuthedRequest>().user?.id ?? null,
);

/** The client's address as `clientIpMiddleware` worked it out, else Express's. */
export const ClientIp = createParamDecorator((_data: unknown, context: ExecutionContext): string => {
  const request = context.switchToHttp().getRequest<ClientIpRequest>();
  return request.clientIp ?? request.ip ?? 'unknown';
});
