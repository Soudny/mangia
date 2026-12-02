import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import type { SessionUser } from '../../shared/auth/session-user.js';
import { CurrentUser } from '../../shared/http/current-user.decorator.js';
import { Public } from '../../shared/http/public.decorator.js';
import { GetAuthConfig } from './queries/get-auth-config/get-auth-config.handler.js';
import { GetMe } from './queries/get-me/get-me.handler.js';

@Controller()
export class AuthController {
  constructor(private readonly queryBus: QueryBus) {}

  @Public()
  @Get('auth-config')
  authConfig() {
    return this.queryBus.execute(new GetAuthConfig());
  }

  @Get('me')
  me(@CurrentUser() user: SessionUser) {
    return this.queryBus.execute(new GetMe(user));
  }
}
