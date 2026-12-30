import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { IdParams } from '@mangia/contracts/common';
import { CreateVariationCommand, ReviseVersionQuery, SaveVersionLinesCommand, UpdateVersionCommand } from '@mangia/contracts/dishes';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import { CreateVariation } from './commands/create-variation/create-variation.handler.js';
import { DeleteVersion } from './commands/delete-version/delete-version.handler.js';
import { SaveVersionLines } from './commands/save-version-lines/save-version-lines.handler.js';
import { SetMainVersion } from './commands/set-main-version/set-main-version.handler.js';
import { UpdateVersion } from './commands/update-version/update-version.handler.js';
import { GetVersion } from './queries/get-version/get-version.handler.js';
import { ReviseVersion } from './queries/revise-version/revise-version.handler.js';

@Controller('versions')
export class VersionsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':id')
  get(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.queryBus.execute(new GetVersion(userId, id));
  }

  @Patch(':id')
  @HttpCode(204)
  update(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(UpdateVersionCommand)) body: UpdateVersionCommand,
  ) {
    return this.commandBus.execute(new UpdateVersion(userId, id, body));
  }

  @Put(':id/lines')
  @HttpCode(204)
  saveLines(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(SaveVersionLinesCommand)) body: SaveVersionLinesCommand,
  ) {
    return this.commandBus.execute(new SaveVersionLines(userId, id, body.lines));
  }

  /** The recipe being edited, changed as the cook asks. A read with a large body, so it is a POST. It never writes. */
  @Post(':id/revision')
  @HttpCode(200)
  revise(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams, @Body(parse(ReviseVersionQuery)) body: ReviseVersionQuery) {
    return this.queryBus.execute(new ReviseVersion(userId, id, body));
  }

  @Post(':id/variations')
  createVariation(
    @UserId() userId: string,
    @Param(parse(IdParams)) { id }: IdParams,
    @Body(parse(CreateVariationCommand)) body: CreateVariationCommand,
  ) {
    return this.commandBus.execute(new CreateVariation(userId, id, body.name, body.storeBoughtFor));
  }

  @Post(':id/main')
  @HttpCode(204)
  makeMain(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new SetMainVersion(userId, id));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@UserId() userId: string, @Param(parse(IdParams)) { id }: IdParams) {
    return this.commandBus.execute(new DeleteVersion(userId, id));
  }
}
