import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import type { AppConfig } from '../config/app-config.js';
import type { Db } from '../db/db.module.js';
import { account, session, user, verification } from '../db/schema.js';
import type { Mailer } from './mailer.js';

const DAY_SECONDS = 60 * 60 * 24;
const SESSION_DAYS = 30;

export function createAuth(config: AppConfig, db: Db, mailer: Mailer) {
  const { env } = config;
  const googleProvider =
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
      : {};
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    basePath: '/api/auth',
    trustedOrigins: config.isProduction ? [env.BETTER_AUTH_URL] : [env.BETTER_AUTH_URL, `http://localhost:${String(env.PORT)}`],
    database: drizzleAdapter(db, { provider: 'pg', schema: { user, session, account, verification } }),
    // Accounts are made only by signing in with Google; an email and password works for an account that has one.
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 8,
      sendResetPassword: ({ user: { email }, url }) => mailer.sendPasswordReset(email, url),
    },
    socialProviders: googleProvider,
    account: { accountLinking: { enabled: true, trustedProviders: ['google'] } },
    session: { expiresIn: DAY_SECONDS * SESSION_DAYS, updateAge: DAY_SECONDS },
    advanced: {
      useSecureCookies: env.BETTER_AUTH_URL.startsWith('https://'),
      // Rate limits sign-ins per client: read the address from the header the edge sets, when there is one.
      ...(config.clientIpHeader ? { ipAddress: { ipAddressHeaders: [config.clientIpHeader] } } : {}),
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export const AUTH = Symbol('AUTH');
