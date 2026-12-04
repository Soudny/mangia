import { splitWait, waitToken, type WaitLanguage } from '@mangia/contracts/dishes';
import { imageToken, type ImageSource } from '@mangia/contracts/images';

/**
 * Edits to a method written as plain text, the way the toolbar and the Enter key make them. Each takes the text and
 * the cursor, and answers the new text and where the cursor goes.
 */
export type MethodEdit = { text: string; cursor: number };

const NUMBERED = /^(\s*)(?:step\s*)?\d+[.)]\s*/i;
/** The photos at the end of a line, which stay last. */
const TRAILING_IMAGES = /(?:[ \t]*!\[[^\]\n]*\]\([^)\n]*\))+[ \t]*$/;

type Line = { index: number; start: number; end: number; text: string };

/** The line the cursor is on. */
export function lineAt(text: string, cursor: number): Line {
  const at = Math.max(0, Math.min(cursor, text.length));
  const start = text.lastIndexOf('\n', at - 1) + 1;
  const newline = text.indexOf('\n', at);
  const end = newline === -1 ? text.length : newline;
  return { index: text.slice(0, start).split('\n').length - 1, start, end, text: text.slice(start, end) };
}

const isStep = (line: string) => NUMBERED.test(line);

/** Numbers the method's steps 1, 2, 3… in order, keeping each line's text. */
export function renumber(text: string): string {
  let step = 0;
  return text
    .split('\n')
    .map((line) => {
      if (!isStep(line)) return line;
      step += 1;
      return line.replace(NUMBERED, `$1${String(step)}. `);
    })
    .join('\n');
}

/** A new, empty step after the line the cursor is on; the method's first step when it is empty. */
export function insertStep(text: string, cursor: number): MethodEdit {
  if (text.trim() === '') return { text: '1. ', cursor: 3 };
  const line = lineAt(text, cursor);
  const next = `${text.slice(0, line.end)}\n0. ${text.slice(line.end)}`;
  const numbered = renumber(next);
  const lines = numbered.split('\n');
  const start = lines.slice(0, line.index + 1).reduce((total, current) => total + current.length + 1, 0);
  return { text: numbered, cursor: start + (lines[line.index + 1]?.length ?? 0) };
}

/** Every line that has text becomes a numbered step; blank lines go. */
export function toSteps(text: string): MethodEdit {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => (isStep(line) ? line : `0. ${line}`));
  const numbered = renumber(lines.join('\n'));
  return { text: numbered, cursor: numbered.length };
}

/**
 * Enter on a step: a new step starts after it, with the text after the cursor; on a step with nothing written, the
 * number goes instead, to end the list. Null when the cursor is not on a step, so Enter types a new line.
 */
export function continueSteps(text: string, cursor: number): MethodEdit | null {
  const line = lineAt(text, cursor);
  const marker = NUMBERED.exec(line.text);
  if (!marker || cursor - line.start < marker[0].length) return null;
  if (line.text.slice(marker[0].length).trim() === '') {
    const next = renumber(`${text.slice(0, line.start)}${text.slice(line.end)}`);
    return { text: next, cursor: line.start };
  }
  const next = `${text.slice(0, cursor).replace(/[ \t]+$/, '')}\n0. ${text.slice(cursor).replace(/^[ \t]+/, '')}`;
  const numbered = renumber(next);
  const lines = numbered.split('\n');
  const start = lines.slice(0, line.index + 1).reduce((total, current) => total + current.length + 1, 0);
  return { text: numbered, cursor: start + (NUMBERED.exec(lines[line.index + 1] ?? '')?.[0].length ?? 0) };
}

const replaceLine = (text: string, line: Line, next: string): MethodEdit => ({
  text: `${text.slice(0, line.start)}${next}${text.slice(line.end)}`,
  cursor: line.start + next.length,
});

/** The cursor's step waits `minutes` before the next one (a wait it had is replaced; 0 takes it off). */
export function withWait(text: string, cursor: number, minutes: number, language: WaitLanguage): MethodEdit {
  const line = lineAt(text, cursor);
  const photos = TRAILING_IMAGES.exec(line.text)?.[0] ?? '';
  const words = splitWait(line.text.slice(0, line.text.length - photos.length)).text;
  const wait = minutes > 0 ? waitToken(minutes, language) : '';
  return replaceLine(text, line, [words, wait, photos.trim()].filter((part) => part !== '').join(' '));
}

/** A photo at the end of the cursor's step. */
export function withPhoto(text: string, cursor: number, source: ImageSource): MethodEdit {
  const line = lineAt(text, cursor);
  if (text.trim() === '') return { text: `1. ${imageToken(source)}`, cursor: 3 };
  const next = `${line.text.trimEnd()} ${imageToken(source)}`.trimStart();
  return replaceLine(text, line, next);
}
