import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import { CreateCookLogCommand, CreateMatchupCommand, DishLabParams, ListCookLogsQuery, UpdateCookLogCommand } from '@mangia/contracts/lab';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { CreateCookLog } from './commands/create-cook-log/create-cook-log.handler.js';
import { CreateMatchup } from './commands/create-matchup/create-matchup.handler.js';
import { DeleteCookLog } from './commands/delete-cook-log/delete-cook-log.handler.js';
import { DeleteMatchup } from './commands/delete-matchup/delete-matchup.handler.js';
import { UpdateCookLog } from './commands/update-cook-log/update-cook-log.handler.js';
import { GetDishLab } from './queries/get-dish-lab/get-dish-lab.handler.js';
import { ListCookLogs } from './queries/list-cook-logs/list-cook-logs.handler.js';

@Controller('lab')
export class LabController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('cook-logs')
  listCookLogs(@UserId() userId: string, @Query(parse(ListCookLogsQuery)) { limit }: ListCookLogsQuery) {
    return this.queryBus.execute(new ListCookLogs(userId, limit));
  }

  @Post('cook-logs')
  createCookLog(@UserId() userId: string, @Body(parse(CreateCookLogCommand)) body: CreateCookLogCommand) {
    return this.commandBus.execute(new CreateCookLog(userId, body));
  }

  @Patch('cook-logs/:id')
  @HttpCode(204)
  updateCookLog(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(UpdateCookLogCommand)) body: UpdateCookLogCommand,
  ) {
    return this.commandBus.execute(new UpdateCookLog(userId, id, body));
  }

  @Delete('cook-logs/:id')
  @HttpCode(204)
  deleteCookLog(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new DeleteCookLog(userId, id));
  }

  @Get('dishes/:dishId')
  getDishLab(@UserId() userId: string, @Param(parse(DishLabParams)) { dishId }: DishLabParams) {
    return this.queryBus.execute(new GetDishLab(userId, dishId));
  }

  @Post('matchups')
  createMatchup(@UserId() userId: string, @Body(parse(CreateMatchupCommand)) body: CreateMatchupCommand) {
    return this.commandBus.execute(new CreateMatchup(userId, body));
  }

  @Delete('matchups/:id')
  @HttpCode(204)
  deleteMatchup(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new DeleteMatchup(userId, id));
  }
}
