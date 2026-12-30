import { isRecipeUnit, type NamedRef, type Tier } from '@mangia/contracts/cookbook';
import type { LineView, RevisionItem, RevisionLine, RevisionRecipe, VersionRevision } from '@mangia/contracts/dishes';
import { imageToken, replaceImages, splitImages } from '@mangia/contracts/images';
import { byKey, catalogueKey, type CookbookCatalogue } from './catalogue.js';
import { validMinutes } from './draft-steps.js';
import { byName } from './ingredient-matching.js';

/** An ingredient or component as the reviser names it: by its catalogue key ("i12"), or a new one by its name. */
type RevisedItem = { key: string | null; name: string; isStaple: boolean };

type RevisedOption = RevisedItem & { tier: Tier; note: string | null };

/** A line as the reviser gives it: with options it is a choice, and `name` is the choice's name. */
export type RevisedLine = RevisedItem & { quantity: number | null; unit: string | null; note: string | null; options: RevisedOption[] };

/** The whole recipe as the reviser gives it back, with a word to the cook on what it did. */
export type RevisedRecipe = {
  isChanged: boolean;
  reply: string;
  /** A short name for the recipe with the change, as a version of the dish. */
  versionName: string;
  servings: number | null;
  makeAheadMinutes: number | null;
  lines: RevisedLine[];
  instructions: string;
};

const MAX_NAME = 100;
const MAX_SLOT_NAME = 60;
const MAX_NOTE = 200;
const MAX_LINES = 100;
const MAX_OPTIONS = 20;
const MAX_SERVINGS = 1000;
const MAX_QUANTITY = 1_000_000;
const MAX_INSTRUCTIONS = 20_000;

const savedItem = ({ name, ...ref }: NamedRef): RevisionItem => ({ ref, name, isStaple: false });

/** A saved line as a revision starts from it. */
export const toRevisionLine = (line: LineView): RevisionLine => {
  const extras = { quantity: line.quantity, unit: line.unit, note: line.note };
  if (line.kind === 'item') return { kind: 'item', item: savedItem(line.ref), ...extras };
  return {
    kind: 'slot',
    slotName: line.slotName,
    ...extras,
    options: line.options.map(({ ref, tier, note }) => ({ item: savedItem(ref), tier, note })),
  };
};

const itemText = ({ ref, name }: RevisionItem) => (ref ? `${catalogueKey(ref)}: ${name}` : `new: ${name}`);

const noteText = (note: string | null) => (note ? ` (${note})` : '');

const lineText = (line: RevisionLine): string => {
  const amount = [line.quantity === null ? '' : String(line.quantity), line.unit ?? ''].filter((part) => part !== '').join(' ');
  const extras = `${amount ? ` | ${amount}` : ''}${noteText(line.note)}`;
  if (line.kind === 'item') return `- ${itemText(line.item)}${extras}`;
  const options = line.options.map((option) => `  - [${option.tier}] ${itemText(option.item)}${noteText(option.note)}`);
  return [`- choice "${line.slotName}"${extras}, one of:`, ...options].join('\n');
};

/** The recipe as the reviser reads it, each ingredient with its catalogue key. */
export const recipeText = (recipe: RevisionRecipe): string =>
  [
    `Servings: ${recipe.servings === null ? 'not set' : String(recipe.servings)}`,
    `Make ahead, in minutes: ${recipe.makeAheadMinutes === null ? 'not set' : String(recipe.makeAheadMinutes)}`,
    `Ingredients:\n${recipe.lines.map(lineText).join('\n') || '(none)'}`,
    `Method:\n${recipe.instructions || '(none)'}`,
  ].join('\n\n');

const textOrNull = (text: string | null, max: number) => {
  const trimmed = text?.trim().slice(0, max).trim() ?? '';
  return trimmed === '' ? null : trimmed;
};

/** What the cook has by the key or the name given, else a new ingredient; null when it names nothing. */
function toItem({ key, name, isStaple }: RevisedItem, catalogue: CookbookCatalogue): RevisionItem | null {
  const known = byKey(key, catalogue) ?? byName(name, catalogue);
  if (known) return { ref: { type: known.type, id: known.id }, name: known.name, isStaple: false };
  const newName = textOrNull(name, MAX_NAME);
  return newName ? { ref: null, name: newName, isStaple } : null;
}

const itemKey = (item: RevisionItem) => (item.ref ? catalogueKey(item.ref) : item.name.toLowerCase());

function toOptions(options: readonly RevisedOption[], catalogue: CookbookCatalogue) {
  const seen = new Set<string>();
  return options
    .flatMap((option) => {
      const item = toItem(option, catalogue);
      if (!item || seen.has(itemKey(item))) return [];
      seen.add(itemKey(item));
      return [{ item, tier: option.tier, note: textOrNull(option.note, MAX_NOTE) }];
    })
    .slice(0, MAX_OPTIONS);
}

const inRange = (value: number | null, max: number): value is number =>
  value !== null && Number.isFinite(value) && value > 0 && value <= max;

function toLine(line: RevisedLine, catalogue: CookbookCatalogue, knownUnits: ReadonlySet<string | null>): RevisionLine[] {
  const extras = {
    quantity: inRange(line.quantity, MAX_QUANTITY) ? line.quantity : null,
    unit: isRecipeUnit(line.unit) || knownUnits.has(line.unit) ? line.unit : null,
    note: textOrNull(line.note, MAX_NOTE),
  };
  const options = toOptions(line.options, catalogue);
  const [firstOption] = options;
  if (firstOption) {
    const slotName = textOrNull(line.name, MAX_SLOT_NAME) ?? firstOption.item.name.slice(0, MAX_SLOT_NAME);
    return [{ kind: 'slot', slotName, ...extras, options }];
  }
  const item = toItem(line, catalogue);
  return item ? [{ kind: 'item', item, ...extras }] : [];
}

/** The method without any photo the recipe did not have: the reviser keeps photos, it cannot add any. */
function withKnownPhotos(instructions: string, original: string): string {
  const known = new Set(splitImages(original).images.map(imageToken));
  return replaceImages(instructions, (source) => (known.has(imageToken(source)) ? source : null));
}

/** The revision for the cook to check: the recipe as it was when nothing changed. */
export function toRevision(revised: RevisedRecipe, original: RevisionRecipe, catalogue: CookbookCatalogue): VersionRevision {
  const reply = revised.reply.trim();
  if (!revised.isChanged) return { isChanged: false, reply, recipe: original };
  const knownUnits = new Set(original.lines.map((line) => line.unit));
  return {
    isChanged: true,
    reply,
    recipe: {
      servings: inRange(revised.servings, MAX_SERVINGS) ? Math.max(1, Math.round(revised.servings)) : null,
      makeAheadMinutes: validMinutes(revised.makeAheadMinutes),
      instructions: withKnownPhotos(revised.instructions, original.instructions).trim().slice(0, MAX_INSTRUCTIONS),
      lines: revised.lines.flatMap((line) => toLine(line, catalogue, knownUnits)).slice(0, MAX_LINES),
    },
  };
}
