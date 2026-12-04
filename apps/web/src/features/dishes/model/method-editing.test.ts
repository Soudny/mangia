import { describe, expect, it } from 'vitest';
import { continueSteps, insertStep, lineAt, renumber, toSteps, withPhoto, withWait } from './method-editing';

const ID = '0f8fad5b-d9cb-469f-a165-70867728950e';
const PHOTO = `![](image:${ID})`;

/** The text with a | where the cursor is. */
const show = ({ text, cursor }: { text: string; cursor: number }) => `${text.slice(0, cursor)}|${text.slice(cursor)}`;

describe('lineAt', () => {
  it('finds the line the cursor is on', () => {
    expect(lineAt('1. Fry.\n2. Boil.', 9)).toEqual({ index: 1, start: 8, end: 16, text: '2. Boil.' });
    expect(lineAt('', 0)).toEqual({ index: 0, start: 0, end: 0, text: '' });
  });
});

describe('renumber', () => {
  it('numbers the steps in order and leaves other lines', () => {
    expect(renumber('3) Fry.\nA note.\nStep 7. Boil.\n1. Serve.')).toBe('1. Fry.\nA note.\n2. Boil.\n3. Serve.');
  });
});

describe('insertStep', () => {
  it('starts the first step of an empty method', () => {
    expect(show(insertStep('  ', 0))).toBe('1. |');
  });

  it('adds a step after the cursor’s line and numbers the rest after it', () => {
    expect(show(insertStep('1. Fry.\n2. Boil.', 3))).toBe('1. Fry.\n2. |\n3. Boil.');
  });
});

describe('toSteps', () => {
  it('makes each written line a step', () => {
    expect(toSteps('Fry the onion.\n\n  Add the rice.\n4. Stir.').text).toBe('1. Fry the onion.\n2. Add the rice.\n3. Stir.');
  });
});

describe('continueSteps', () => {
  it('starts the next step on Enter, taking the text after the cursor', () => {
    expect(show(continueSteps('1. Fry.\n2. Boil.', 7) ?? { text: '', cursor: 0 })).toBe('1. Fry.\n2. |\n3. Boil.');
    expect(show(continueSteps('1. Fry. Then boil.', 7) ?? { text: '', cursor: 0 })).toBe('1. Fry.\n2. |Then boil.');
  });

  it('ends the list on Enter in an empty step', () => {
    expect(show(continueSteps('1. Fry.\n2. ', 11) ?? { text: '', cursor: 0 })).toBe('1. Fry.\n|');
  });

  it('leaves Enter alone off a step, or before its number', () => {
    expect(continueSteps('Fry the onion.', 4)).toBeNull();
    expect(continueSteps('1. Fry.', 1)).toBeNull();
  });
});

describe('withWait', () => {
  it('puts the wait at the end of the step, before its photos, replacing one it had', () => {
    expect(withWait(`1. Knead. ${PHOTO}\n2. Bake.`, 2, 720, 'en').text).toBe(`1. Knead. [wait 12h] ${PHOTO}\n2. Bake.`);
    expect(withWait('1. Knead. [wait 1h]', 2, 90, 'hr').text).toBe('1. Knead. [čekaj 1h 30m]');
  });

  it('takes the wait off for 0', () => {
    expect(withWait('1. Knead. [wait 1h]', 2, 0, 'en').text).toBe('1. Knead.');
  });
});

describe('withPhoto', () => {
  it('adds the photo at the end of the cursor’s step', () => {
    expect(show(withPhoto('1. Fry.\n2. Boil.', 2, { kind: 'stored', id: ID }))).toBe(`1. Fry. ${PHOTO}|\n2. Boil.`);
  });
});
