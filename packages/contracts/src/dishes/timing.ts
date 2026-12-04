import { z } from 'zod';
import { Id } from '../common/index.js';

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

/** The longest a step can wait or a recipe can be made ahead: two weeks. */
export const MAX_AHEAD_MINUTES = 14 * MINUTES_PER_DAY;

/** From this long ahead, a recipe has to be started on an earlier day than it is eaten. */
export const DAY_AHEAD_FROM_MINUTES = 8 * MINUTES_PER_HOUR;

export const AheadMinutes = z.number().int().positive().max(MAX_AHEAD_MINUTES);

/** The words a wait can be written with: the app's languages. */
export const WAIT_WORDS = { en: 'wait', hr: 'čekaj' } as const;
export type WaitLanguage = keyof typeof WAIT_WORDS;

/**
 * A wait after a step is written at the end of its line, like `[wait 12h]` or `[čekaj 1h 30m]`: how long the dough
 * rises or the meat marinates before the next step. Keeping it in the text keeps it with its step whatever the cook edits.
 */
const WAIT_TOKEN = /[ \t]*\[\s*(?:wait|čekaj|cekaj)\s+((?:\d+(?:[.,]\d+)?\s*(?:d|h|min|m)\s*)+)\]/giu;
const DURATION_PART = /(\d+(?:[.,]\d+)?)\s*(d|h|min|m)/giu;

const UNIT_MINUTES: Record<string, number> = { d: MINUTES_PER_DAY, h: MINUTES_PER_HOUR, min: 1, m: 1 };

/** Minutes in a duration like `1d 2h 30m`, `12h` or `1,5h`, or null when it is not one. */
export function parseDuration(text: string): number | null {
  const trimmed = text.trim().toLowerCase();
  if (trimmed === '') return null;
  if (/^\d+$/.test(trimmed)) return clampMinutes(Number(trimmed));
  const rest = trimmed.replaceAll(DURATION_PART, '').trim();
  if (rest !== '') return null;
  let minutes = 0;
  for (const [, amount, unit] of trimmed.matchAll(DURATION_PART)) {
    minutes += Number((amount ?? '0').replace(',', '.')) * (UNIT_MINUTES[unit ?? 'm'] ?? 1);
  }
  return clampMinutes(minutes);
}

const clampMinutes = (minutes: number): number | null => {
  const rounded = Math.round(minutes);
  return rounded > 0 ? Math.min(rounded, MAX_AHEAD_MINUTES) : null;
};

/** A duration written the way the cook types one: `1d 2h 30m`. */
export function durationText(minutes: number): string {
  const days = Math.floor(minutes / MINUTES_PER_DAY);
  const hours = Math.floor((minutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR);
  const rest = minutes % MINUTES_PER_HOUR;
  const parts = [days ? `${String(days)}d` : '', hours ? `${String(hours)}h` : '', rest ? `${String(rest)}m` : ''];
  return parts.filter((part) => part !== '').join(' ') || '0m';
}

export const waitToken = (minutes: number, language: WaitLanguage = 'en'): string => `[${WAIT_WORDS[language]} ${durationText(minutes)}]`;

/** A step's text without its wait, and how long the wait is (0 when it has none). */
export function splitWait(text: string): { text: string; waitMinutes: number } {
  let waitMinutes = 0;
  const rest = text.replaceAll(WAIT_TOKEN, (_token: string, duration: string) => {
    waitMinutes += parseDuration(duration) ?? 0;
    return '';
  });
  return { text: rest.replaceAll(/[ \t]{2,}/g, ' ').trim(), waitMinutes: Math.min(waitMinutes, MAX_AHEAD_MINUTES) };
}

/** How long a method waits in all, between and after its steps. */
export const methodWaitMinutes = (instructions: string): number =>
  Math.min(
    instructions.split('\n').reduce((total, line) => total + splitWait(line).waitMinutes, 0),
    MAX_AHEAD_MINUTES,
  );

/** How far ahead to start: on an earlier day (`days` before), or on the day, so many minutes before. */
export type StartAhead = { kind: 'days'; days: number } | { kind: 'sameDay'; minutes: number };

/**
 * Cook day is taken as the `DAY_AHEAD_FROM_MINUTES` before serving: anything earlier is on the day before, and each
 * 24 hours further back a day earlier. A dough started 26 hours before dinner is started the day before.
 */
export function startAhead(minutes: number): StartAhead | null {
  if (minutes <= 0) return null;
  if (minutes < DAY_AHEAD_FROM_MINUTES) return { kind: 'sameDay', minutes };
  return { kind: 'days', days: Math.max(1, Math.ceil((minutes - DAY_AHEAD_FROM_MINUTES) / MINUTES_PER_DAY)) };
}

/** A component that has to be started ahead, and how long before it is used. */
export const AheadComponent = z.object({ id: Id, name: z.string(), leadMinutes: z.number().int() });
export type AheadComponent = z.infer<typeof AheadComponent>;

/**
 * How long a recipe takes to be ready beyond cooking it: the waits in its method, how long before it is eaten or
 * used it has to be made (`makeAheadMinutes`), and the components it needs made first. `leadMinutes` is how long
 * before serving to start, with the slowest component's lead included.
 */
export const RecipeTiming = z.object({
  waitMinutes: z.number().int(),
  makeAheadMinutes: z.number().int().nullable(),
  leadMinutes: z.number().int(),
  components: z.array(AheadComponent),
});
export type RecipeTiming = z.infer<typeof RecipeTiming>;
