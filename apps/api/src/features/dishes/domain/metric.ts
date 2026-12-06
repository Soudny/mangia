import { RECIPE_UNITS, type RecipeUnit } from '@mangia/contracts/cookbook';

/** Units of the US and imperial systems: a read recipe never uses them, it converts to metric. */
const IMPERIAL_UNITS: ReadonlySet<RecipeUnit> = new Set(['cup', 'lb', 'oz']);

/** The units a read recipe may use: metric measures, spoons, and words like pinch or clove that every cook uses. */
export const IMPORT_UNITS = RECIPE_UNITS.filter((unit) => !IMPERIAL_UNITS.has(unit)) as [RecipeUnit, ...RecipeUnit[]];

/** °C for °F, to the nearest 5 as ovens are set (350 °F is 175 °C, 425 °F is 220 °C). */
export const celsius = (fahrenheit: number): number => Math.round(((fahrenheit - 32) * 5) / 9 / 5) * 5;

/**
 * A temperature in °F (350°F, 350 °F, 350F, 350 degrees Fahrenheit), or a range of them (500–550°F), in the
 * recipe's text.
 */
const FAHRENHEIT = /(\d{2,3})(?:\s*(?:–|-|to)\s*(\d{2,3}))?(?:\s*[°º]\s*F|\s+degrees\s+F(?:ahrenheit)?|F)\b/gi;

/** The text with every temperature in °F written in °C: the reader is asked to, and this catches what it missed. */
export const withCelsius = (text: string): string =>
  text.replaceAll(FAHRENHEIT, (_match, from: string, to: string | undefined) =>
    to === undefined ? `${String(celsius(Number(from)))} °C` : `${String(celsius(Number(from)))}–${String(celsius(Number(to)))} °C`,
  );
