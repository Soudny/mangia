import type { ImageSource } from './image.js';

/**
 * A step's photo is written at the end of its line in the method, like a Markdown image: `![](image:<id>)` for a
 * stored one, or `![](https://…)` for one a read recipe page shows until the dish is created. Keeping it in the text
 * keeps it with its step whatever the cook edits.
 */
const IMAGE_TOKEN = /!\[[^\]\n]*\]\((?:image:([0-9a-f-]{36})|(https?:\/\/[^\s)]+))\)/gi;
/** The same, with the spaces before it, which go when the photo does. */
const SPACED_IMAGE_TOKEN = /([ \t]*)!\[[^\]\n]*\]\((?:image:([0-9a-f-]{36})|(https?:\/\/[^\s)]+))\)/gi;

export const imageToken = (source: ImageSource): string => `![](${source.kind === 'stored' ? `image:${source.id}` : source.url})`;

const sourceOf = (match: RegExpMatchArray): ImageSource | null => {
  if (match[1]) return { kind: 'stored', id: match[1].toLowerCase() };
  return match[2] ? { kind: 'url', url: match[2] } : null;
};

/** The text without its photos, and the photos it has, in order. */
export function splitImages(text: string): { text: string; images: ImageSource[] } {
  const images = [...text.matchAll(IMAGE_TOKEN)].map(sourceOf).filter((source): source is ImageSource => source !== null);
  return {
    text: text
      .replaceAll(IMAGE_TOKEN, '')
      .replaceAll(/[ \t]{2,}/g, ' ')
      .trim(),
    images,
  };
}

/** The ids of the stored photos in a method. */
export const storedImageIds = (instructions: string): string[] =>
  splitImages(instructions).images.flatMap((image) => (image.kind === 'stored' ? [image.id] : []));

/** The method with each photo's source replaced by what `replace` gives, or the photo dropped when it gives null. */
export function replaceImages(instructions: string, replace: (source: ImageSource) => ImageSource | null): string {
  return instructions
    .split('\n')
    .map((line) =>
      line
        .replaceAll(SPACED_IMAGE_TOKEN, (_token: string, spaces: string, id?: string, url?: string) => {
          const source = sourceOf(['', id ?? '', url ?? ''] as unknown as RegExpMatchArray);
          const next = source ? replace(source) : null;
          return next ? `${spaces}${imageToken(next)}` : '';
        })
        .trimEnd(),
    )
    .join('\n');
}

const NUMBERED = /^\s*(?:step\s*)?\d+[.)]\s*/i;

/** The lines of a method that are steps: their index among the method's lines, in order. */
const stepLines = (lines: readonly string[]) => lines.flatMap((line, index) => (NUMBERED.test(line) ? [index] : []));

/** The method with a photo added at the end of its `step`th numbered step (from 0), or as written when there is no such step. */
export function withStepImage(instructions: string, step: number, source: ImageSource): string {
  const lines = instructions.split('\n');
  const at = stepLines(lines)[step];
  if (at === undefined) return instructions;
  return lines.map((line, index) => (index === at ? `${line.trimEnd()} ${imageToken(source)}` : line)).join('\n');
}

/** The method without a stored photo. */
export const withoutImage = (instructions: string, id: string): string =>
  replaceImages(instructions, (source) => (source.kind === 'stored' && source.id === id ? null : source));
