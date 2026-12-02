import { describe, expect, it } from 'vitest';
import { ValidationError } from '../../../shared/errors/app-error.js';
import { assertCooksShareDish, assertEachChoiceLoggedOnce } from './cook-log-rules.js';

describe('assertEachChoiceLoggedOnce', () => {
  it('accepts distinct choices', () => {
    expect(() => {
      assertEachChoiceLoggedOnce([{ slotName: 'Cheese' }, { slotName: 'Pasta' }]);
    }).not.toThrow();
  });

  it('rejects the same choice twice, ignoring case', () => {
    expect(() => {
      assertEachChoiceLoggedOnce([{ slotName: 'Cheese' }, { slotName: 'cheese' }]);
    }).toThrow(expect.objectContaining({ code: 'choice_logged_twice' }) as ValidationError);
  });
});

describe('assertCooksShareDish', () => {
  it('accepts cooks of one dish', () => {
    expect(() => {
      assertCooksShareDish([4, 4]);
    }).not.toThrow();
  });

  it('rejects cooks of different dishes', () => {
    expect(() => {
      assertCooksShareDish([4, 5]);
    }).toThrow(ValidationError);
  });
});
