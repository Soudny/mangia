import { describe, expect, it, vi } from 'vitest';
import type { CreateCookLogCommand } from '@mangia/contracts/lab';
import { ValidationError } from '../../../../shared/errors/app-error.js';
import type { CookbookOwnership } from '../../../../shared/ownership/cookbook-ownership.js';
import type { LabRepository } from '../../lab.repository.js';
import { CreateCookLog, CreateCookLogHandler } from './create-cook-log.handler.js';

const setup = () => {
  const ownership = { version: vi.fn().mockResolvedValue({}), refs: vi.fn().mockResolvedValue(undefined) };
  const lab = {
    findRefNames: vi.fn().mockResolvedValue({ ingredients: new Map([[1, 'Dukat Gouda']]), components: new Map() }),
    insertCookLog: vi.fn().mockResolvedValue(9),
  };
  const handler = new CreateCookLogHandler(ownership as unknown as CookbookOwnership, lab as unknown as LabRepository);
  return { handler, ownership, lab };
};

const command = (choices: CreateCookLogCommand['choices']): CreateCookLogCommand => ({
  versionId: 3,
  cookedAt: '2026-11-30',
  rating: 4,
  notes: null,
  choices,
});

describe('CreateCookLogHandler', () => {
  it('stores the cook with a name snapshot of each choice', async () => {
    const { handler, ownership, lab } = setup();
    const choices = [
      { slotName: 'Cheese', ref: { type: 'ingredient' as const, id: 1 } },
      { slotName: 'Sauce', ref: { type: 'component' as const, id: 2 } },
    ];

    const result = await handler.execute(new CreateCookLog('user-1', command(choices)));

    expect(result).toEqual({ id: 9 });
    expect(ownership.version).toHaveBeenCalledWith('user-1', 3);
    expect(ownership.refs).toHaveBeenCalledWith('user-1', [choices[0]?.ref, choices[1]?.ref]);
    expect(lab.insertCookLog).toHaveBeenCalledWith({
      userId: 'user-1',
      versionId: 3,
      cookedAt: '2026-11-30',
      rating: 4,
      notes: null,
      choices: [
        { slotName: 'Cheese', ref: { type: 'ingredient', id: 1, name: 'Dukat Gouda' } },
        { slotName: 'Sauce', ref: { type: 'component', id: 2, name: '?' } },
      ],
    });
  });

  it('refuses a choice logged twice', async () => {
    const { handler, lab } = setup();
    const ref = { type: 'ingredient' as const, id: 1 };

    const result = handler.execute(
      new CreateCookLog(
        'user-1',
        command([
          { slotName: 'Cheese', ref },
          { slotName: 'cheese', ref },
        ]),
      ),
    );

    await expect(result).rejects.toMatchObject({ code: 'choice_logged_twice' });
    await expect(result).rejects.toBeInstanceOf(ValidationError);
    expect(lab.insertCookLog).not.toHaveBeenCalled();
  });
});
