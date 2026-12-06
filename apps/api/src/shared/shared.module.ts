import { Global, Module } from '@nestjs/common';
import { AppConfig } from './config/app-config.js';
import { CookbookGraphRepository } from './cookbook-graph/cookbook-graph.repository.js';
import { FolderImageStore } from './images/folder-image-store.js';
import { ImageSaver } from './images/image-saver.js';
import { ImageStore } from './images/image-store.js';
import { ImageSweeper } from './images/image-sweeper.js';
import { ImagesRepository } from './images/images.repository.js';
import { S3ImageStore } from './images/s3-image-store.js';
import { UnconfiguredImageStore } from './images/unconfigured-image-store.js';
import { ClaudeIngredientTranslator } from './ingredient-names/claude-ingredient-translator.js';
import { IngredientNamesSweeper } from './ingredient-names/ingredient-names-sweeper.js';
import { IngredientNames } from './ingredient-names/ingredient-names.js';
import { IngredientTranslator } from './ingredient-names/ingredient-translator.js';
import { CookbookOwnership } from './ownership/cookbook-ownership.js';
import { PreferredChainsRepository } from './price-source/preferred-chains.repository.js';
import { ProductVerdictsRepository } from './product-verdicts/product-verdicts.repository.js';

const imageStore = (config: AppConfig): ImageStore => {
  const bucket = config.imageBucket;
  if (bucket) return new S3ImageStore(bucket);
  const directory = config.imageDir;
  return directory ? new FolderImageStore(directory) : new UnconfiguredImageStore();
};

const providers = [
  CookbookGraphRepository,
  CookbookOwnership,
  PreferredChainsRepository,
  ProductVerdictsRepository,
  ImagesRepository,
  ImageSaver,
  ImageSweeper,
  IngredientNames,
  IngredientNamesSweeper,
  { provide: IngredientTranslator, useClass: ClaudeIngredientTranslator },
  { provide: ImageStore, inject: [AppConfig], useFactory: imageStore },
];

@Global()
@Module({ providers, exports: providers })
export class SharedModule {}
