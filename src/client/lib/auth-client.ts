import { createAuthClient } from 'better-auth/react';

/** Better Auth client; requests go to /api/auth on the same origin. */
export const authClient = createAuthClient();
