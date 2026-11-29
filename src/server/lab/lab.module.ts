import { Body, Controller, Delete, Get, HttpCode, Module, Param, Patch, Post, Query as QueryParams } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { z } from 'zod';
import { idSchema } from '../../shared/cookbook.js';
import { cookLogInputSchema, cookLogPatchSchema, matchupInputSchema, type CookLogInput, type CookLogPatch, type MatchupInput } from '../../shared/lab.js';
import { UserId } from '../auth/session.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { CookbookModule } from '../cookbook/cookbook.module.js';
import {
  CreateCookLogCommand,
  CreateCookLogHandler,
  CreateMatchupCommand,
  CreateMatchupHandler,
  DeleteCookLogCommand,
  DeleteCookLogHandler,
  DeleteMatchupCommand,
  DeleteMatchupHandler,
  UpdateCookLogCommand,
  UpdateCookLogHandler,
} from './lab.commands.js';
import { GetDishLabHandler, GetDishLabQuery, ListCookLogsHandler, ListCookLogsQuery } from './lab.queries.js';

const IdPipe = new ZodPipe(idSchema);
const listSchema = z.object({ limit: z.coerce.number().int().min(1).max(200).default(30) });

@Controller('lab')
export class LabController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('cook-logs')
  list(@UserId() userId: string, @QueryParams(new ZodPipe(listSchema)) q: { limit: number }) {
    return this.queryBus.execute(new ListCookLogsQuery(userId, q.limit));
  }

  @Get('dishes/:dishId')
  dish(@UserId() userId: string, @Param('dishId', IdPipe) dishId: number) {
    return this.queryBus.execute(new GetDishLabQuery(userId, dishId));
  }

  @Post('cook-logs')
  createLog(@UserId() userId: string, @Body(new ZodPipe(cookLogInputSchema)) body: CookLogInput) {
    return this.commandBus.execute(new CreateCookLogCommand(userId, body));
  }

  @Patch('cook-logs/:id')
  @HttpCode(204)
  updateLog(@UserId() userId: string, @Param('id', IdPipe) id: number, @Body(new ZodPipe(cookLogPatchSchema)) body: CookLogPatch) {
    return this.commandBus.execute(new UpdateCookLogCommand(userId, id, body));
  }

  @Delete('cook-logs/:id')
  @HttpCode(204)
  deleteLog(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.commandBus.execute(new DeleteCookLogCommand(userId, id));
  }

  @Post('matchups')
  createMatchup(@UserId() userId: string, @Body(new ZodPipe(matchupInputSchema)) body: MatchupInput) {
    return this.commandBus.execute(new CreateMatchupCommand(userId, body));
  }

  @Delete('matchups/:id')
  @HttpCode(204)
  deleteMatchup(@UserId() userId: string, @Param('id', IdPipe) id: number) {
    return this.commandBus.execute(new DeleteMatchupCommand(userId, id));
  }
}

@Module({
  imports: [CookbookModule],
  controllers: [LabController],
  providers: [
    ListCookLogsHandler,
    GetDishLabHandler,
    CreateCookLogHandler,
    UpdateCookLogHandler,
    DeleteCookLogHandler,
    CreateMatchupHandler,
    DeleteMatchupHandler,
  ],
})
export class LabModule {}
