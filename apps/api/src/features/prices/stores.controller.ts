import { Body, Controller, Get, HttpCode, Put } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { SetPreferredChainsCommand } from '@mangia/contracts/prices';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { SetPreferredChains } from './commands/set-preferred-chains/set-preferred-chains.handler.js';
import { GetPreferredChains } from './queries/get-preferred-chains/get-preferred-chains.handler.js';

@Controller('stores')
export class StoresController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('chains')
  chains(@UserId() userId: string) {
    return this.queryBus.execute(new GetPreferredChains(userId));
  }

  @Put('chains')
  @HttpCode(204)
  setChains(@UserId() userId: string, @Body(parse(SetPreferredChainsCommand)) body: SetPreferredChainsCommand) {
    return this.commandBus.execute(new SetPreferredChains(userId, body));
  }
}
