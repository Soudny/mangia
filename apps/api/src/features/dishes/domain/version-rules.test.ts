import { describe, expect, it } from 'vitest';
import { ConflictError } from '../../../shared/errors/app-error.js';
import { assertKeepsOneVersion, assertMainNotDeleted, assertMainStaysActive } from './version-rules.js';

describe('assertMainStaysActive', () => {
  it('lets any version stay active and other versions change status', () => {
    expect(() => {
      assertMainStaysActive(true, 'active');
    }).not.toThrow();
    expect(() => {
      assertMainStaysActive(true, undefined);
    }).not.toThrow();
    expect(() => {
      assertMainStaysActive(false, 'retired');
    }).not.toThrow();
  });

  it('refuses to retire the main version', () => {
    expect(() => {
      assertMainStaysActive(true, 'retired');
    }).toThrow(expect.objectContaining({ code: 'main_version_must_stay_active' }) as Error);
  });
});

describe('assertMainNotDeleted', () => {
  it('refuses to delete the main version', () => {
    expect(() => {
      assertMainNotDeleted(true);
    }).toThrow(ConflictError);
    expect(() => {
      assertMainNotDeleted(false);
    }).not.toThrow();
  });
});

describe('assertKeepsOneVersion', () => {
  it('refuses to delete the only version', () => {
    expect(() => {
      assertKeepsOneVersion(1);
    }).toThrow(expect.objectContaining({ code: 'needs_one_version' }) as Error);
    expect(() => {
      assertKeepsOneVersion(2);
    }).not.toThrow();
  });
});
