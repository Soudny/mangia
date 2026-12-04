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
  CLIENT_IP_HEADER: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^[a-z0-9-]+$/i)
      .optional(),
  ),
  CIJENE_API_URL: z.preprocess(emptyToUndefined, z.url().default('https://api.cijene.dev')),
  CIJENE_API_KEY: optionalString,
  PRICE_SOURCE: z.preprocess(emptyToUndefined, z.enum(['auto', 'api', 'archive']).default('auto')),
  PRICE_ARCHIVE_LIST_URL: z.preprocess(emptyToUndefined, z.url().default('https://api.cijene.dev/v0/list')),
  PRICE_IMPORT_INTERVAL_HOURS: z.preprocess(emptyToUndefined, z.coerce.number().min(0).max(168).optional()),
  ANTHROPIC_API_KEY: optionalString,
  SUPADATA_API_KEY: optionalString,
  RECIPE_IMPORT_MODEL: z.preprocess(emptyToUndefined, z.enum(['sonnet', 'opus']).default('sonnet')),
  S3_ENDPOINT: z.preprocess(emptyToUndefined, z.url().optional()),
  S3_REGION: z.preprocess(emptyToUndefined, z.string().default('eu-central-1')),
  S3_BUCKET: optionalString,
  S3_ACCESS_KEY_ID: optionalString,
  S3_SECRET_ACCESS_KEY: optionalString,
  IMAGE_DIR: optionalString,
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

  /** The Claude model that translates ingredient names: a small, quick one is enough. */
  readonly translationModel = 'claude-haiku-5-5';

  /** The Claude model that reads recipes: Sonnet by default, Opus when RECIPE_IMPORT_MODEL=opus. */
  get recipeImportModel(): (typeof RECIPE_IMPORT_MODELS)[keyof typeof RECIPE_IMPORT_MODELS] {
    return RECIPE_IMPORT_MODELS[this.env.RECIPE_IMPORT_MODEL];
  }

  /**
   * Where images are kept: an S3 bucket when it is set up. The endpoint is only for S3-compatible stores
   * (Cloudflare R2, MinIO); AWS S3 needs just the region.
   */
  get imageBucket(): { endpoint: string | null; region: string; bucket: string; accessKeyId: string; secretAccessKey: string } | null {
    const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = this.env;
    if (!S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return null;
    return {
      endpoint: S3_ENDPOINT ?? null,
      region: S3_REGION,
      bucket: S3_BUCKET,
      accessKeyId: S3_ACCESS_KEY_ID,
      secretAccessKey: S3_SECRET_ACCESS_KEY,
    };
  }

  /** Without a bucket, development keeps images in a folder; production has none, since its disk does not last. */
  get imageDir(): string | null {
    return this.env.IMAGE_DIR ?? (this.isProduction ? null : '.data/images');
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

  /** The header a trusted edge sets to the client's address (behind Cloudflare, `cf-connecting-ip`), lower case; null when not set. */
  get clientIpHeader(): string | null {
    return this.env.CLIENT_IP_HEADER?.toLowerCase() ?? null;
  }

  get trustProxy(): boolean | number | string {
    const value = this.env.TRUST_PROXY;
    if (/^\d+$/.test(value)) return Number(value);
    if (value === 'true' || value === 'false') return value === 'true';
    return value;
  }

  static load(source: NodeJS.ProcessEnv = process.env): AppConfig {
    const parsed = EnvSchema.safeParse(source);
    if (!parsed.success) {
      const lines = parsed.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`);
      throw new Error(`Invalid configuration:\n${lines.join('\n')}`);
    }
    return new AppConfig(parsed.data);
  }
}
