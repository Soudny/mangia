import { describe, expect, it } from 'vitest';
import type { DishDetails, VersionListItem } from '@mangia/contracts/dishes';
import { selectVersionId } from './select-version';
import { toMakeAhead, toVersionChanges } from './version-changes';

const version = (id: number): VersionListItem => ({
  id,
  name: `v${String(id)}`,
  status: 'active',
  servings: null,
  makeAheadMinutes: null,
  parentVersionId: null,
  isMain: false,
  createdAt: '2026-01-01T00:00:00.000Z',
});

const dish = (mainVersionId: number | null, ids: number[]): DishDetails => ({
  id: 1,
  name: 'Soup',
  description: null,
  kind: 'dish',
  course: null,
  mainVersionId,
  mainVersionName: null,
  versionCount: ids.length,
  storeBought: null,
  canFreeze: false,
  imageId: null,
  leadMinutes: 0,
  sourceUrl: null,
  versions: ids.map(version),
  usedBy: [],
  sharing: { isPublic: false, slug: null },
});

describe('selectVersionId', () => {
  it('uses the requested version when the dish has it', () => {
    expect(selectVersionId(dish(1, [1, 2]), '2')).toBe(2);
  });

  it('falls back to the main version, then the first one', () => {
    expect(selectVersionId(dish(2, [1, 2]), '9')).toBe(2);
    expect(selectVersionId(dish(null, [3, 4]), null)).toBe(3);
    expect(selectVersionId(dish(null, []), null)).toBeNull();
  });
});

describe('toVersionChanges', () => {
  it('keeps the old name when the new one is blank and rounds servings', () => {
    expect(
      toVersionChanges({ name: '  ', status: 'retired', servings: '3.6', makeAhead: '1d 2h', instructions: 'Stir' }, 'Original'),
    ).toEqual({
      name: 'Original',
      status: 'retired',
      servings: 4,
      makeAheadMinutes: 26 * 60,
      instructions: 'Stir',
    });
  });

  it('clears servings that are empty or not positive', () => {
    const meta = { name: 'A', status: 'active', makeAhead: '', instructions: '' } as const;

    expect(toVersionChanges({ ...meta, servings: '' }, 'A').servings).toBeNull();
    expect(toVersionChanges({ ...meta, servings: '-2' }, 'A').servings).toBeNull();
    expect(toVersionChanges({ ...meta, servings: 'x' }, 'A').servings).toBeNull();
  });

  it('reads a make-ahead as a duration, empty for none', () => {
    expect(toMakeAhead('')).toBeNull();
    expect(toMakeAhead('12h')).toBe(720);
    expect(toMakeAhead('overnight')).toBeUndefined();
  });
});
