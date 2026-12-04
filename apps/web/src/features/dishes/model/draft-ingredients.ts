import type { NamedRef } from '@mangia/contracts/cookbook';
import type { ComponentRecipe, DraftIngredient, DraftRecipeIngredient, NewDishLine, RecipeLine } from '@mangia/contracts/dishes';
import { quantityText, toQuantity } from './quantity';

/**
 * What to do with one ingredient of a read recipe. `eitherWay` adds a component that can be bought too: the recipe
 * makes it, and its store-bought ingredient of the same name is there when buying is easier.
 */
export type IngredientChoice = 'match' | 'newIngredient' | 'newComponent' | 'eitherWay' | 'skip';

/**
 * One ingredient of a read recipe as the cook edits it: its amount as typed, its unit ('' for a count), the choice
 * (null while the cook still has to decide), and whether a new ingredient is a staple. `match` is what of theirs the
 * cook uses with the 'match' choice (null while they pick it from their list), and `suggested` what the reader found
 * they may have.
 */
export type DraftIngredientRow = Omit<DraftIngredient, 'quantity' | 'unit' | 'isStaple' | 'candidates' | 'recipe'> & {
  quantity: string;
  unit: string;
  choice: IngredientChoice | null;
  isStaple: boolean;
  suggested: NamedRef[];
  /** For a part the read recipe makes separately: its own recipe, with its ingredients to decide on like these. */
  recipe: DraftRecipeRows | null;
};

export type DraftRecipeRows = {
  servings: number | null;
  makeAheadMinutes: number | null;
  instructions: string;
  ingredients: DraftIngredientRow[];
};

export type DraftIngredientChange = Partial<Pick<DraftIngredientRow, 'quantity' | 'unit' | 'choice' | 'isStaple' | 'match'>>;

/** What it may be among the cook's own, so they should say whether it is. */
export const isMaybeTheirs = (ingredient: Pick<DraftIngredient, 'match' | 'candidates'>): boolean =>
  ingredient.match === null && ingredient.candidates.length > 0;

export const defaultChoice = (ingredient: DraftRecipeIngredient): IngredientChoice | null => {
  if (ingredient.match) return 'match';
  if (ingredient.isEitherWay || isMaybeTheirs(ingredient)) return null;
  return ingredient.newType === 'component' ? 'newComponent' : 'newIngredient';
};

const toRow = ({ candidates, ...ingredient }: DraftRecipeIngredient, recipe: DraftRecipeRows | null): DraftIngredientRow => ({
  ...ingredient,
  quantity: quantityText(ingredient.quantity),
  unit: ingredient.unit ?? '',
  choice: defaultChoice({ ...ingredient, candidates }),
  suggested: ingredient.match ? [ingredient.match, ...candidates] : candidates,
  recipe,
});

export const toIngredientRows = (ingredients: readonly DraftIngredient[]): DraftIngredientRow[] =>
  ingredients.map(({ recipe, ...ingredient }) =>
    toRow(ingredient, recipe ? { ...recipe, ingredients: recipe.ingredients.map((sub) => toRow(sub, null)) } : null),
  );

/** A row for one of the cook's own ingredients or components, added by hand. */
export const pickedRow = (ref: NamedRef): DraftIngredientRow => ({
  name: ref.name,
  sourceName: null,
  quantity: '',
  unit: '',
  note: null,
  match: ref,
  newType: ref.type,
  isEitherWay: false,
  isStaple: false,
  choice: 'match',
  suggested: [ref],
  recipe: null,
});

/** Creating the dish makes this component from the recipe read for it, rather than using one the cook has. */
export const makesRecipe = (row: Pick<DraftIngredientRow, 'choice' | 'recipe'>): boolean =>
  row.recipe !== null && (row.choice === 'newComponent' || row.choice === 'eitherWay');

/** The rows and, for components made from the read recipe, their own ingredients: all the cook decides on. */
const withRecipeRows = (rows: readonly DraftIngredientRow[]): DraftIngredientRow[] =>
  rows.flatMap((row) => [row, ...(makesRecipe(row) ? (row.recipe?.ingredients ?? []) : [])]);

const NEW_CHOICES = ['newIngredient', 'newComponent', 'eitherWay', 'skip'] as const;

/** One entry of the choice list: use one of the cook's own, pick another of theirs, or a choice that adds or skips it. */
export type ChoiceOption =
  | { value: string; kind: 'use'; ref: NamedRef }
  | { value: 'other'; kind: 'other' }
  | { value: Exclude<IngredientChoice, 'match'>; kind: 'choice' };

const refValue = (ref: Pick<NamedRef, 'type' | 'id'>) => `use:${ref.type}:${String(ref.id)}`;

const sameRef = (a: Pick<NamedRef, 'type' | 'id'>, b: Pick<NamedRef, 'type' | 'id'>) => a.type === b.type && a.id === b.id;

export function choiceOptions(row: Pick<DraftIngredientRow, 'suggested' | 'match' | 'choice'>): ChoiceOption[] {
  const match = row.choice === 'match' ? row.match : null;
  const picked = match && !row.suggested.some((ref) => sameRef(ref, match)) ? [match] : [];
  return [
    ...[...row.suggested, ...picked].map((ref) => ({ value: refValue(ref), kind: 'use' as const, ref })),
    { value: 'other', kind: 'other' },
    ...NEW_CHOICES.map((choice) => ({ value: choice, kind: 'choice' as const })),
  ];
}

/** The choice list's value for the row: '' while undecided. */
export function choiceValue(row: Pick<DraftIngredientRow, 'choice' | 'match'>): string {
  if (row.choice !== 'match') return row.choice ?? '';
  return row.match ? refValue(row.match) : 'other';
}

/** What picking an entry of the choice list changes. */
export function choiceChange(option: ChoiceOption): DraftIngredientChange {
  switch (option.kind) {
    case 'use': {
      return { choice: 'match', match: option.ref };
    }
    case 'other': {
      return { choice: 'match', match: null };
    }
    case 'choice': {
      return { choice: option.value };
    }
  }
}

/** The cook is picking one of their own from the list. */
export const isPickingTheirs = (row: Pick<DraftIngredientRow, 'choice' | 'match'>): boolean => row.choice === 'match' && row.match === null;

/** The cook still has to decide: buy or make, whether it is one of theirs, or which of theirs. */
export const needsDecision = (row: Pick<DraftIngredientRow, 'choice' | 'match'>): boolean => row.choice === null || isPickingTheirs(row);

export const undecidedCount = (rows: readonly DraftIngredientRow[]): number => withRecipeRows(rows).filter(needsDecision).length;

/** A staple is offered only for an ingredient the dish adds. */
export const canBeStaple = (row: Pick<DraftIngredientRow, 'choice'>): boolean => row.choice === 'newIngredient';

function toLine(row: DraftIngredientRow): RecipeLine | null {
  const extras = { quantity: toQuantity(row.quantity), unit: row.unit || null, note: row.note };
  const created = { kind: 'new' as const, name: row.name, isStaple: false, canBuyToo: false };
  switch (row.choice) {
    case null:
    case 'skip': {
      return null;
    }
    case 'match': {
      return row.match ? { target: { kind: 'existing', ref: { type: row.match.type, id: row.match.id } }, ...extras } : null;
    }
    case 'newIngredient': {
      return { target: { ...created, type: 'ingredient', isStaple: row.isStaple }, ...extras };
    }
    case 'newComponent': {
      return { target: { ...created, type: 'component' }, ...extras };
    }
    case 'eitherWay': {
      return { target: { ...created, type: 'component', canBuyToo: true }, ...extras };
    }
  }
}

const toRecipeLines = (rows: readonly DraftIngredientRow[]): RecipeLine[] =>
  rows.map(toLine).filter((line): line is RecipeLine => line !== null);

const toComponentRecipe = ({ instructions, servings, makeAheadMinutes, ingredients }: DraftRecipeRows): ComponentRecipe => ({
  instructions,
  servings,
  makeAheadMinutes,
  lines: toRecipeLines(ingredients),
});

/** The dish's lines; a component made from the read recipe brings that recipe along. */
export const toNewDishLines = (rows: readonly DraftIngredientRow[]): NewDishLine[] =>
  rows.flatMap((row): NewDishLine[] => {
    const line = toLine(row);
    if (!line) return [];
    if (line.target.kind === 'new' && row.recipe && makesRecipe(row)) {
      return [{ ...line, target: { ...line.target, recipe: toComponentRecipe(row.recipe) } }];
    }
    return [line];
  });

const uniqueNames = (rows: readonly DraftIngredientRow[], choices: readonly IngredientChoice[]) =>
  new Set(
    withRecipeRows(rows)
      .filter((row) => row.choice !== null && choices.includes(row.choice))
      .map((row) => row.name.toLowerCase()),
  ).size;

/** How many ingredients and components creating the dish will add; buy-or-make adds one of each. */
export const countNew = (rows: readonly DraftIngredientRow[]) => ({
  ingredients: uniqueNames(rows, ['newIngredient', 'eitherWay']),
  components: uniqueNames(rows, ['newComponent', 'eitherWay']),
});
