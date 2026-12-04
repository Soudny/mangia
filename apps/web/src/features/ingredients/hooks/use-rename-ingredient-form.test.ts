import { describe, expect, it } from 'vitest';
import { renameChanges } from './use-rename-ingredient-form';

const values = { nameHr: 'Kikiriki maslac', nameEn: 'Peanut butter' };

describe('renameChanges', () => {
  it('sends only the names that changed', () => {
    expect(renameChanges(values, { nameEn: true })).toEqual({ nameEn: 'Peanut butter' });
    expect(renameChanges(values, {})).toEqual({});
  });

  it('sends a name emptied by the cook as null, to be translated again', () => {
    expect(renameChanges({ ...values, nameEn: '' }, { nameHr: true, nameEn: true })).toEqual({ nameHr: 'Kikiriki maslac', nameEn: null });
  });
});
