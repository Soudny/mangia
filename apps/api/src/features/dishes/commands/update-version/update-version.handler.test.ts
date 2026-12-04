import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { DishPhotos } from '../../dish-photos.js';
import type { VersionsRepository } from '../../versions.repository.js';
import { UpdateVersion, UpdateVersionHandler } from './update-version.handler.js';

const db = { name: 'db' };

const setup = (mainVersionId: number) => {
  const ownership = { version: vi.fn().mockResolvedValue({ dish: { id: 3, championVariantId: mainVersionId } }) };
  const versions = { update: vi.fn().mockResolvedValue(undefined) };
  const photos = { method: vi.fn((_user: string, text: string) => Promise.resolve(text.replace('https://example.com/a.jpg', 'image:x'))) };
  const handler = new UpdateVersionHandler(
    db as unknown as Db,
    ownership as unknown as CookbookOwnership,
    versions as unknown as VersionsRepository,
    photos as unknown as DishPhotos,
  );
  return { handler, versions, photos };
};

describe('UpdateVersionHandler', () => {
  it("saves the method's linked photos", async () => {
    const { handler, versions } = setup(1);

    await handler.execute(new UpdateVersion('user-1', 2, { instructions: '1. Fry. ![](https://example.com/a.jpg)' }));

    expect(versions.update).toHaveBeenCalledWith(db, 2, { instructions: '1. Fry. ![](image:x)' });
  });

  it('updates the version', async () => {
    const { handler, versions } = setup(1);

    await handler.execute(new UpdateVersion('user-1', 2, { name: 'Spicy', status: 'retired' }));

    expect(versions.update).toHaveBeenCalledWith(db, 2, { name: 'Spicy', status: 'retired' });
  });

  it('keeps the main version active', async () => {
    const { handler, versions } = setup(2);

    await expect(handler.execute(new UpdateVersion('user-1', 2, { status: 'experimental' }))).rejects.toMatchObject({
      code: 'main_version_must_stay_active',
    });
    expect(versions.update).not.toHaveBeenCalled();
  });

  it('skips the write when nothing changed', async () => {
    const { handler, versions } = setup(2);

    await handler.execute(new UpdateVersion('user-1', 2, {}));

    expect(versions.update).not.toHaveBeenCalled();
  });
});
