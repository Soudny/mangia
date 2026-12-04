import { Module } from '@nestjs/common';
import { UploadImageHandler } from './commands/upload-image/upload-image.handler.js';
import { ImagesController } from './images.controller.js';
import { GetImageHandler } from './queries/get-image/get-image.handler.js';

@Module({ controllers: [ImagesController], providers: [UploadImageHandler, GetImageHandler] })
export class ImagesModule {}
