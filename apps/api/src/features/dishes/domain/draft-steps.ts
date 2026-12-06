import { MAX_AHEAD_MINUTES, splitWait, waitToken, type WaitLanguage } from '@mangia/contracts/dishes';
import { imageToken, splitImages } from '@mangia/contracts/images';
import { withCelsius } from './metric.js';

/** A step, with the photo the source shows for it and how long to wait after it (rising, resting, chilling). */
export type ExtractedStep = { text: string; imageUrl: string | null; waitMinutes: number | null };

const MAX_INSTRUCTIONS = 20_000;

const stripNumbering = (step: string) => step.replace(/^\s*(?:step\s*)?\d+[.)]\s*/i, '');

/** A web address the source gave for a photo, or null when it is not one. */
export function photoUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.href.length <= 2000 ? url.href : null;
  } catch {
    return null;
  }
}

/** Minutes the reader gave, rounded and capped, or null when there are none. */
export const validMinutes = (minutes: number | null) =>
  minutes !== null && Number.isFinite(minutes) && minutes >= 1 ? Math.min(Math.round(minutes), MAX_AHEAD_MINUTES) : null;

/** A step's text alone: without numbering, and without anything that looks like a photo or a wait. */
const plainStep = (text: string) =>
  splitWait(splitImages(stripNumbering(text)).text)
    .text.replaceAll(/\s+/g, ' ')
    .trim();

/**
 * Numbered steps, each with its wait and photo at the end of its line. Text that looks like a photo or a wait is not
 * taken for one.
 */
export function formatSteps(steps: readonly ExtractedStep[], language: WaitLanguage = 'en'): string {
  return steps
    .map((step) => ({ text: withCelsius(plainStep(step.text)), url: photoUrl(step.imageUrl), wait: validMinutes(step.waitMinutes) }))
    .filter((step) => step.text !== '')
    .map(({ text, url, wait }, index) =>
      [`${String(index + 1)}. ${text}`, wait ? waitToken(wait, language) : '', url ? imageToken({ kind: 'url', url }) : '']
        .filter((part) => part !== '')
        .join(' '),
    )
    .join('\n')
    .slice(0, MAX_INSTRUCTIONS);
}
