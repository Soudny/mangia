import { Module } from '@nestjs/common';
import { CreateCookLogHandler } from './commands/create-cook-log/create-cook-log.handler.js';
import { CreateMatchupHandler } from './commands/create-matchup/create-matchup.handler.js';
import { DeleteCookLogHandler } from './commands/delete-cook-log/delete-cook-log.handler.js';
import { DeleteMatchupHandler } from './commands/delete-matchup/delete-matchup.handler.js';
import { UpdateCookLogHandler } from './commands/update-cook-log/update-cook-log.handler.js';
import { LabController } from './lab.controller.js';
import { LabRepository } from './lab.repository.js';
import { GetDishLabHandler } from './queries/get-dish-lab/get-dish-lab.handler.js';
import { ListCookLogsHandler } from './queries/list-cook-logs/list-cook-logs.handler.js';

@Module({
  controllers: [LabController],
  providers: [
    LabRepository,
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
