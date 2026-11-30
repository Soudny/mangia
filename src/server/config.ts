import { z } from 'zod';

const emptyToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const optionalString = z.preprocess(emptyToUndefined, z.string().optional());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url({ message: 'DATABASE_URL must be a Postgres connection URL' }),
  BETTER_AUTH_SECRET: z.string().min(32, 'BETTER_AUTH_SECRET must be at least 32 characters'),
  /** Public URL the browser uses (the Vite dev server in development). */
  BETTER_AUTH_URL: z.string().url().default('http://localhost:5173'),
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  /** Express "trust proxy" setting, so guest-order throttling sees real client IPs behind a proxy. */
  TRUST_PROXY: z.preprocess(emptyToUndefined, z.string().default('loopback')),
  CIJENE_API_URL: z.preprocess(emptyToUndefined, z.string().url().default('https://api.cijene.dev')),
  /** Without a key the app runs, but price features answer "price lookup is not set up". */
  CIJENE_API_KEY: optionalString,
  /** Apply pending migrations before starting. Defaults to on in production, off otherwise. */
  MIGRATE_ON_START: z.preprocess(emptyToUndefined, z.enum(['true', 'false']).optional()),
});

export type Env = z.infer<typeof envSchema>;

/** Validated runtime configuration. Inject it by class. */
export class AppConfig {
  constructor(readonly env: Env) {}

  get googleEnabled(): boolean {
    return Boolean(this.env.GOOGLE_CLIENT_ID && this.env.GOOGLE_CLIENT_SECRET);
  }

  get isProduction(): boolean {
    return this.env.NODE_ENV === 'production';
  }

  get migrateOnStart(): boolean {
    return this.env.MIGRATE_ON_START ? this.env.MIGRATE_ON_START === 'true' : this.isProduction;
  }

  static load(source: NodeJS.ProcessEnv = process.env): AppConfig {
    // On Render, default the public URL to the one Render assigns the service.
    const withDefaults = { ...source, BETTER_AUTH_URL: source.BETTER_AUTH_URL || source.RENDER_EXTERNAL_URL };
    const parsed = envSchema.safeParse(withDefaults);
    if (!parsed.success) {
      const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`);
      throw new Error(`Invalid configuration:\n${lines.join('\n')}`);
    }
    return new AppConfig(parsed.data);
  }
}

