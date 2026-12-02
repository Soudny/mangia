import { describe, expect, it, vi } from 'vitest';
import type { Db } from '../../../../shared/db/db.module.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { VersionsRepository } from '../../versions.repository.js';
import { DeleteVersion, DeleteVersionHandler } from './delete-version.handler.js';

const setup = ({ mainVersionId, versionCount }: { mainVersionId: number; versionCount: number }) => {
  const ownership = { version: vi.fn().mockResolvedValue({ dish: { id: 3, championVariantId: mainVersionId } }) };
  const versions = { countForDish: vi.fn().mockResolvedValue(versionCount), delete: vi.fn().mockResolvedValue(undefined) };
  const handler = new DeleteVersionHandler({} as Db, ownership as unknown as CookbookOwnership, versions as unknown as VersionsRepository);
  return { handler, versions };
};

describe('DeleteVersionHandler', () => {
  it('deletes a version that is not the main one', async () => {
    const { handler, versions } = setup({ mainVersionId: 1, versionCount: 2 });

    await handler.execute(new DeleteVersion('user-1', 2));

    expect(versions.delete).toHaveBeenCalledWith(2);
  });

  it('refuses to delete the main version', async () => {
    const { handler, versions } = setup({ mainVersionId: 2, versionCount: 2 });

    await expect(handler.execute(new DeleteVersion('user-1', 2))).rejects.toMatchObject({
      code: 'main_version_cannot_be_deleted',
      status: 409,
    });
    expect(versions.delete).not.toHaveBeenCalled();
  });

  it('refuses to delete the last version', async () => {
    const { handler, versions } = setup({ mainVersionId: 1, versionCount: 1 });

    await expect(handler.execute(new DeleteVersion('user-1', 2))).rejects.toMatchObject({ code: 'needs_one_version', status: 400 });
    expect(versions.delete).not.toHaveBeenCalled();
  });
});
