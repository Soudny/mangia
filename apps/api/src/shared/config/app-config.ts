import { z } from 'zod';

const emptyToUndefined = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? undefined : value);
const optionalString = z.preprocess(emptyToUndefined, z.string().optional());

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.url({ error: 'DATABASE_URL must be a Postgres connection URL' }),
  BETTER_AUTH_SECRET: z.string().min(32, 'BETTER_AUTH_SECRET must be at least 32 characters'),
  BETTER_AUTH_URL: z.url().default('http://localhost:5173'),
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  TRUST_PROXY: z.preprocess(emptyToUndefined, z.string().default('loopback')),
  CIJENE_API_URL: z.preprocess(emptyToUndefined, z.url().default('https://api.cijene.dev')),
  CIJENE_API_KEY: optionalString,
  PRICE_SOURCE: z.preprocess(emptyToUndefined, z.enum(['auto', 'api', 'archive']).default('auto')),
  PRICE_ARCHIVE_LIST_URL: z.preprocess(emptyToUndefined, z.url().default('https://api.cijene.dev/v0/list')),
  PRICE_IMPORT_INTERVAL_HOURS: z.preprocess(emptyToUndefined, z.coerce.number().min(0).max(168).optional()),
  ANTHROPIC_API_KEY: optionalString,
  SUPADATA_API_KEY: optionalString,
  RECIPE_IMPORT_MODEL: z.preprocess(emptyToUndefined, z.enum(['sonnet', 'opus']).default('sonnet')),
  MIGRATE_ON_START: z.preprocess(emptyToUndefined, z.enum(['true', 'false']).optional()),
});

export type Env = z.infer<typeof EnvSchema>;

const DEFAULT_PRODUCTION_IMPORT_INTERVAL_HOURS = 6;

const RECIPE_IMPORT_MODELS = { sonnet: 'claude-sonnet-5-5', opus: 'claude-opus-5-5' } as const;

export class AppConfig {
  constructor(readonly env: Env) {}

  get isGoogleEnabled(): boolean {
    return Boolean(this.env.GOOGLE_CLIENT_ID && this.env.GOOGLE_CLIENT_SECRET);
  }

  get isRecipeImportEnabled(): boolean {
    return Boolean(this.env.ANTHROPIC_API_KEY);
  }

  /** The Claude model that reads recipes: Sonnet by default, Opus when RECIPE_IMPORT_MODEL=opus. */
  get recipeImportModel(): (typeof RECIPE_IMPORT_MODELS)[keyof typeof RECIPE_IMPORT_MODELS] {
    return RECIPE_IMPORT_MODELS[this.env.RECIPE_IMPORT_MODEL];
  }

  get isProduction(): boolean {
    return this.env.NODE_ENV === 'production';
  }

  get shouldMigrateOnStart(): boolean {
    return this.env.MIGRATE_ON_START ? this.env.MIGRATE_ON_START === 'true' : this.isProduction;
  }

  get priceSource(): 'api' | 'archive' {
    const source = this.env.PRICE_SOURCE;
    if (source !== 'auto') return source;
    return this.env.CIJENE_API_KEY ? 'api' : 'archive';
  }

  get priceImportIntervalHours(): number {
    return this.env.PRICE_IMPORT_INTERVAL_HOURS ?? (this.isProduction ? DEFAULT_PRODUCTION_IMPORT_INTERVAL_HOURS : 0);
  }

  get trustProxy(): boolean | number | string {
    const value = this.env.TRUST_PROXY;
    if (/^\d+$/.test(value)) return Number(value);
    if (value === 'true' || value === 'false') return value === 'true';
    return value;
  }

  static load(source: NodeJS.ProcessEnv = process.env): AppConfig {
    const withDefaults = { ...source, BETTER_AUTH_URL: source.BETTER_AUTH_URL ?? source.RENDER_EXTERNAL_URL };
    const parsed = EnvSchema.safeParse(withDefaults);
    if (!parsed.success) {
      const lines = parsed.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`);
      throw new Error(`Invalid configuration:\n${lines.join('\n')}`);
    }
    return new AppConfig(parsed.data);
  }
}
