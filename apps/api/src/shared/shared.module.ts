import { Global, Module } from '@nestjs/common';
import { CookbookGraphRepository } from './cookbook-graph/cookbook-graph.repository.js';
import { CookbookOwnership } from './ownership/cookbook-ownership.js';
import { PreferredChainsRepository } from './price-source/preferred-chains.repository.js';

const providers = [CookbookGraphRepository, CookbookOwnership, PreferredChainsRepository];

@Global()
@Module({ providers, exports: providers })
export class SharedModule {}
