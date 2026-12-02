import { describe, expect, it } from 'vitest';
import { ApiError } from '../api/api-client';
import { translate, type TFunction } from '../i18n/translate';
import { errorText } from './error-text';

const t: TFunction = (key, params) => translate('hr', key, params);

describe('errorText', () => {
  it('translates error codes', () => {
    expect(errorText(new ApiError(409, { code: 'already_exists', message: 'That already exists' }), t)).toBe('To već postoji');
  });

  it('names what still uses a record', () => {
    const error = new ApiError(409, { code: 'still_used', message: 'x', params: { thing: 'recipe' } });
    expect(errorText(error, t)).toBe('Ovo se još koristi: recept');
  });

  it('interpolates parameters', () => {
    const error = new ApiError(400, { code: 'recipe_loop', message: 'x', params: { path: 'Pesto → Sauce → Pesto' } });
    expect(errorText(error, t)).toBe('Recept bi tako sadržavao sam sebe: Pesto → Sauce → Pesto');
  });

  it('falls back to a generic message for unexpected errors', () => {
    expect(errorText(new Error('boom'), t)).toBe(t('common.somethingWrong'));
  });
});
