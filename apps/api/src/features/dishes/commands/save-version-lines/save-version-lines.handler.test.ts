import { describe, expect, it, vi } from 'vitest';
import type { LineInput } from '@mangia/contracts/dishes';
import type { CookbookGraphRepository } from '../../../../shared/cookbook-graph/cookbook-graph.repository.js';
import { comp, GraphBuilder, item } from '../../../../shared/cookbook-graph/testing/test-graph.js';
import type { Db } from '../../../../shared/db/db.module.js';
import { ValidationError } from '../../../../shared/errors/app-error.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { VersionsRepository } from '../../versions.repository.js';
import { SaveVersionLines, SaveVersionLinesHandler } from './save-version-lines.handler.js';

const setup = (builder: GraphBuilder, dishId: number) => {
  const tx = { name: 'tx' };
  const db = { transaction: vi.fn((work: (executor: unknown) => Promise<void>) => work(tx)) };
  const ownership = {
    version: vi.fn().mockResolvedValue({ dish: { id: dishId }, version: { id: builder.mainVersionOf(dishId) } }),
    refs: vi.fn().mockResolvedValue(undefined),
  };
  const graphs = { load: vi.fn().mockResolvedValue(builder.graph) };
  const versions = {
    update: vi.fn().mockResolvedValue(undefined),
    deleteLines: vi.fn().mockResolvedValue(undefined),
    insertLines: vi.fn().mockResolvedValue(undefined),
  };
  const handler = new SaveVersionLinesHandler(
    db as unknown as Db,
    ownership as unknown as CookbookOwnership,
    graphs as unknown as CookbookGraphRepository,
    versions as unknown as VersionsRepository,
  );
  return { handler, tx, ownership, versions };
};

const useComponent = (id: number): LineInput => ({ kind: 'item', ref: { type: 'component', id }, quantity: null, unit: null, note: null });

describe('SaveVersionLinesHandler', () => {
  it('checks the references and replaces the lines in one transaction', async () => {
    const builder = new GraphBuilder().component(21, 'Sauce', []).dish(10, 'Pasta', []);
    const { handler, tx, ownership, versions } = setup(builder, 10);
    const versionId = builder.mainVersionOf(10);

    await handler.execute(new SaveVersionLines('user-1', versionId, [useComponent(21)]));

    expect(ownership.refs).toHaveBeenCalledWith('user-1', [{ type: 'component', id: 21 }]);
    expect(versions.deleteLines).toHaveBeenCalledWith(tx, versionId);
    expect(versions.insertLines).toHaveBeenCalledWith(tx, versionId, [useComponent(21)]);
    expect(versions.update).toHaveBeenCalledWith(tx, versionId, { updatedAt: expect.any(Date) as Date });
  });

  it('refuses lines that would make the recipe contain itself', async () => {
    const builder = new GraphBuilder().component(21, 'Sauce', [item(comp(20))]).component(20, 'Pesto', []);
    const { handler, versions } = setup(builder, 20);

    const saving = handler.execute(new SaveVersionLines('user-1', builder.mainVersionOf(20), [useComponent(21)]));

    await expect(saving).rejects.toBeInstanceOf(ValidationError);
    await expect(saving).rejects.toMatchObject({ code: 'recipe_loop', params: { path: 'Pesto → Sauce → Pesto' } });
    expect(versions.insertLines).not.toHaveBeenCalled();
  });
});
