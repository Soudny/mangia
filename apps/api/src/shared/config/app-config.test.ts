import { describe, expect, it } from 'vitest';
import { AppConfig } from './app-config.js';

const BASE_ENV = { DATABASE_URL: 'postgres://localhost:5432/mangia', BETTER_AUTH_SECRET: 'x'.repeat(32) };

describe('AppConfig.recipeImportModel', () => {
  it('reads recipes with Sonnet by default', () => {
    expect(AppConfig.load(BASE_ENV).recipeImportModel).toBe('claude-sonnet-5-5');
    expect(AppConfig.load({ ...BASE_ENV, RECIPE_IMPORT_MODEL: '' }).recipeImportModel).toBe('claude-sonnet-5-5');
  });

  it('switches to Opus', () => {
    expect(AppConfig.load({ ...BASE_ENV, RECIPE_IMPORT_MODEL: 'opus' }).recipeImportModel).toBe('claude-opus-5-5');
  });

  it('rejects an unknown model', () => {
    expect(() => AppConfig.load({ ...BASE_ENV, RECIPE_IMPORT_MODEL: 'haiku' })).toThrow(/RECIPE_IMPORT_MODEL/);
  });
});
