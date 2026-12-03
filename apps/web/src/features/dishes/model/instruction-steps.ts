const NUMBERED = /^\s*(?:step\s*)?\d+[.)]\s*/i;

/**
 * The method as numbered steps when it is written that way ("1. Fry the onion"), or null when it is free text,
 * which is then shown as written.
 */
export function instructionSteps(instructions: string): string[] | null {
  const lines = instructions
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  if (lines.length === 0 || !lines.every((line) => NUMBERED.test(line))) return null;
  return lines.map((line) => line.replace(NUMBERED, ''));
}
