import { describe, expect, it } from 'vitest';
import { renameChanges } from './use-rename-ingredient-form';

const values = { name: 'Kikiriki maslac', nameHr: 'Kikiriki maslac', nameEn: 'Peanut butter' };

describe('renameChanges', () => {
  it('sends only what changed', () => {
    expect(renameChanges(values, { nameEn: true })).toEqual({ nameEn: 'Peanut butter' });
    expect(renameChanges(values, { name: true })).toEqual({ name: 'Kikiriki maslac' });
  });

  it('leaves out a translation emptied by the cook', () => {
    expect(renameChanges({ ...values, nameHr: '' }, { name: true, nameHr: true })).toEqual({ name: 'Kikiriki maslac' });
  });
});
