import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { AuthConfig } from '@mangia/contracts/auth';
import { AppConfig } from '../../../../shared/config/app-config.js';

export class GetAuthConfig extends Query<AuthConfig> {}

@QueryHandler(GetAuthConfig)
export class GetAuthConfigHandler implements IQueryHandler<GetAuthConfig, AuthConfig> {
  constructor(private readonly config: AppConfig) {}

  execute(): Promise<AuthConfig> {
    return Promise.resolve({ isGoogleEnabled: this.config.isGoogleEnabled });
  }
}
