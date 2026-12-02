import { Inject, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { fromNodeHeaders } from 'better-auth/node';
import { UnauthorizedError } from '../errors/app-error.js';
import { IS_PUBLIC } from '../http/public.decorator.js';
import { AUTH, type Auth } from './create-auth.js';
import type { AuthedRequest } from './session-user.js';

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(AUTH) private readonly auth: Auth,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, [context.getHandler(), context.getClass()]) ?? false;
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const session = await this.auth.api.getSession({ headers: fromNodeHeaders(request.headers) }).catch(() => null);
    if (session) {
      const { id, email, name, image } = session.user;
      request.user = { id, email, name, image };
    }
    if (!isPublic && !session) throw new UnauthorizedError();
    return true;
  }
}
