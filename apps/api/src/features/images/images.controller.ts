import { Body, Controller, Get, Param, Post, Res } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import type { Response } from 'express';
import { ImageParams, type UploadedImage } from '@mangia/contracts/images';
import { UserId } from '../../shared/http/current-user.decorator.js';
import { Public } from '../../shared/http/public.decorator.js';
import { parse } from '../../shared/http/zod-validation.pipe.js';
import type { StoredImage } from '../../shared/images/image-store.js';
import { UploadImage } from './commands/upload-image/upload-image.handler.js';
import { GetImage } from './queries/get-image/get-image.handler.js';

/** A stored image never changes: a new photo gets a new id. */
const CACHE_FOREVER = 'public, max-age=31536000, immutable';

@Controller('images')
export class ImagesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  /** The photo is the request body, sent with its own image type (see UPLOAD_IMAGE_TYPES). */
  @Post()
  upload(@UserId() userId: string, @Body() body: unknown): Promise<UploadedImage> {
    return this.commandBus.execute(new UploadImage(userId, body));
  }

  /** Public, since guests see dish photos on menus; an image's id is random, so only those who are shown it have it. */
  @Public()
  @Get(':id')
  async get(@Param(parse(ImageParams)) { id }: ImageParams, @Res() response: Response): Promise<void> {
    const image: StoredImage = await this.queryBus.execute(new GetImage(id));
    response.set({ 'Content-Type': image.contentType, 'Cache-Control': CACHE_FOREVER, 'X-Content-Type-Options': 'nosniff' });
    response.send(image.body);
  }
}
