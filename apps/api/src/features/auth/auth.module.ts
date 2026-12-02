import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { GetAuthConfigHandler } from './queries/get-auth-config/get-auth-config.handler.js';
import { GetMeHandler } from './queries/get-me/get-me.handler.js';

@Module({
  controllers: [AuthController],
  providers: [GetAuthConfigHandler, GetMeHandler],
})
export class AuthModule {}
