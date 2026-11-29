import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { AppConfig } from '../config.js';
import type { SessionUser } from './session.js';

export interface AuthConfig {
  googleEnabled: boolean;
}

export class GetAuthConfigQuery extends Query<AuthConfig> {}

@QueryHandler(GetAuthConfigQuery)
export class GetAuthConfigHandler implements IQueryHandler<GetAuthConfigQuery, AuthConfig> {
  constructor(private readonly config: AppConfig) {}

  async execute(): Promise<AuthConfig> {
    return { googleEnabled: this.config.googleEnabled };
  }
}

export class GetMeQuery extends Query<SessionUser> {
  constructor(readonly user: SessionUser) {
    super();
  }
}

@QueryHandler(GetMeQuery)
export class GetMeHandler implements IQueryHandler<GetMeQuery, SessionUser> {
  async execute({ user }: GetMeQuery): Promise<SessionUser> {
    return user;
  }
}
