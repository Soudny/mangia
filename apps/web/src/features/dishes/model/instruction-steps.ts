import { splitImages, type ImageSource } from '@mangia/contracts/images';

const NUMBERED = /^\s*(?:step\s*)?\d+[.)]\s*/i;

/** A step of the method: its text and the photos at the end of its line. */
export type MethodStep = { text: string; images: ImageSource[] };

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
  return lines.map((line) => splitImages(line.replace(NUMBERED, '')));
}

/** A free-text method without its photos, which are shown after it. */
export function freeMethod(instructions: string): MethodStep {
  const { images } = splitImages(instructions);
  const text = instructions
    .split('\n')
    .map((line) => splitImages(line).text)
    .join('\n')
    .trim();
  return { text, images };
}
