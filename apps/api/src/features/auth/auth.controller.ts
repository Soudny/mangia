import { Body, Controller, Get, HttpCode, Put } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { SetUserLangCommand } from '@mangia/contracts/auth';
import type { SessionUser } from '../../shared/auth/session-user.js';
import { CurrentUser, UserId } from '../../shared/http/current-user.decorator.js';
import { Public } from '../../shared/http/public.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { SetUserLang } from './commands/set-user-lang/set-user-lang.handler.js';
import { GetAuthConfig } from './queries/get-auth-config/get-auth-config.handler.js';
import { GetMe } from './queries/get-me/get-me.handler.js';

@Controller()
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Public()
  @Get('auth-config')
  authConfig() {
    return this.queryBus.execute(new GetAuthConfig());
  }

  @Get('me')
  me(@CurrentUser() user: SessionUser) {
    return this.queryBus.execute(new GetMe(user));
  }

  /** Saves the app language the cook picked. */
  @Put('me/lang')
  @HttpCode(204)
  setLang(@UserId() userId: string, @Body(parse(SetUserLangCommand)) { lang }: SetUserLangCommand) {
    return this.commandBus.execute(new SetUserLang(userId, lang));
  }
}
