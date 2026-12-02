import type { Request } from 'express';

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  image?: string | null;
};

export type AuthedRequest = Request & { user?: SessionUser };
