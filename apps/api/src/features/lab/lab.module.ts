import { Module } from '@nestjs/common';
import { DeleteReviewHandler } from './commands/delete-review/delete-review.handler.js';
import { LabController } from './lab.controller.js';
import { LabRepository } from './lab.repository.js';
import { GetDishLabHandler } from './queries/get-dish-lab/get-dish-lab.handler.js';

@Module({
  controllers: [LabController],
  providers: [LabRepository, GetDishLabHandler, DeleteReviewHandler],
})
export class LabModule {}
