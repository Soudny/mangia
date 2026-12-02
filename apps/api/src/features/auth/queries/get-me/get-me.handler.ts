import { Query, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import type { Me } from '@mangia/contracts/auth';
import type { SessionUser } from '../../../../shared/auth/session-user.js';

export class GetMe extends Query<Me> {
  constructor(readonly user: SessionUser) {
    super();
  }
}

@QueryHandler(GetMe)
export class GetMeHandler implements IQueryHandler<GetMe, Me> {
  execute({ user }: GetMe): Promise<Me> {
    return Promise.resolve(user);
  }
}
