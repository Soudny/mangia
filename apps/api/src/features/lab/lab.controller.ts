import { Controller, Delete, Get, HttpCode, Param } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import { DishLabParams } from '@mangia/contracts/lab';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { DeleteReview } from './commands/delete-review/delete-review.handler.js';
import { GetDishLab } from './queries/get-dish-lab/get-dish-lab.handler.js';

/** A dish's lab: how it went each time it was cooked in a plan. Reviews are written from the plan. */
@Controller('lab')
export class LabController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('dishes/:dishId')
  getDishLab(@UserId() userId: string, @Param(parse(DishLabParams)) { dishId }: DishLabParams) {
    return this.queryBus.execute(new GetDishLab(userId, dishId));
  }

  @Delete('reviews/:id')
  @HttpCode(204)
  deleteReview(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new DeleteReview(userId, id));
  }
}
