import { Inject, Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { fromNodeHeaders } from 'better-auth/node';
import { AUTH, type Auth } from './auth.js';
import { IS_PUBLIC, type AuthedRequest } from './session.js';

/** Global guard: every route needs a session unless marked @Public(). */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(AUTH) private readonly auth: Auth,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()]);
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const session = await this.auth.api.getSession({ headers: fromNodeHeaders(req.headers) }).catch(() => null);
    if (session) {
      req.user = { id: session.user.id, email: session.user.email, name: session.user.name, image: session.user.image };
    }
    if (isPublic) return true;
    if (!session) throw new UnauthorizedException('Please sign in');
    return true;
  }
}
