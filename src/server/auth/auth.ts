import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import type { AppConfig } from '../config.js';
import type { Db } from '../db/db.module.js';
import * as schema from '../db/schema.js';
import type { Mailer } from './mailer.js';

export function createAuth(config: AppConfig, db: Db, mailer: Mailer) {
  const { env } = config;
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    basePath: '/api/auth',
    // In development the Node server on PORT can also serve a built client, so trust it too.
    trustedOrigins: config.isProduction
      ? [env.BETTER_AUTH_URL]
      : [env.BETTER_AUTH_URL, `http://localhost:${env.PORT}`],
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      sendResetPassword: async ({ user, url }) => {
        await mailer.sendPasswordReset(user.email, url);
      },
    },
    socialProviders: config.googleEnabled
      ? { google: { clientId: env.GOOGLE_CLIENT_ID!, clientSecret: env.GOOGLE_CLIENT_SECRET! } }
      : {},
    account: {
      accountLinking: { enabled: true, trustedProviders: ['google'] },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    advanced: {
      useSecureCookies: env.BETTER_AUTH_URL.startsWith('https://'),
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export const AUTH = Symbol('AUTH');
