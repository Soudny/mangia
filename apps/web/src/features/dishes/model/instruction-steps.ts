import { splitWait } from '@mangia/contracts/dishes';
import { splitImages, type ImageSource } from '@mangia/contracts/images';

const NUMBERED = /^\s*(?:step\s*)?\d+[.)]\s*/i;

/** A step of the method: its text, the photos at the end of its line, and how long to wait after it. */
export type MethodStep = { text: string; images: ImageSource[]; waitMinutes: number };

const toStep = (line: string): MethodStep => {
  const { text, images } = splitImages(line);
  const wait = splitWait(text);
  return { text: wait.text, images, waitMinutes: wait.waitMinutes };
};

/**
 * The method as numbered steps when it is written that way ("1. Fry the onion"), or null when it is free text,
 * which is then shown as written (see `freeMethod`).
 */
export function instructionSteps(instructions: string): MethodStep[] | null {
  const lines = instructions
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  if (lines.length === 0 || !lines.every((line) => NUMBERED.test(line))) return null;
  return lines.map((line) => toStep(line.replace(NUMBERED, '')));
}

/** A free-text method without its photos and waits, which are shown after it. */
export function freeMethod(instructions: string): MethodStep {
  const lines = instructions.split('\n').map(toStep);
  return {
    text: lines
      .map((line) => line.text)
      .join('\n')
      .trim(),
    images: lines.flatMap((line) => line.images),
    waitMinutes: lines.reduce((total, line) => total + line.waitMinutes, 0),
  };
}
