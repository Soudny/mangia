import type { DraftIngredient, NewDishLine } from '@mangia/contracts/dishes';
import { quantityText, toQuantity } from './quantity';

/**
 * What to do with one ingredient of a read recipe. `eitherWay` adds a component that can be bought too: the recipe
 * makes it, and its store-bought ingredient of the same name is there when buying is easier.
 */
export type IngredientChoice = 'match' | 'newIngredient' | 'newComponent' | 'eitherWay' | 'skip';

/**
 * One ingredient of a read recipe as the cook edits it: its amount as typed, its unit ('' for a count), the choice
 * (null while the cook still has to decide between buying and making it), and whether a new ingredient is a staple.
 */
export type DraftIngredientRow = Omit<DraftIngredient, 'quantity' | 'unit' | 'isStaple'> & {
  quantity: string;
  unit: string;
  choice: IngredientChoice | null;
  isStaple: boolean;
};

export type DraftIngredientChange = Partial<Pick<DraftIngredientRow, 'quantity' | 'unit' | 'choice' | 'isStaple'>>;

export const defaultChoice = (ingredient: DraftIngredient): IngredientChoice | null => {
  if (ingredient.match) return 'match';
  if (ingredient.isEitherWay) return null;
  return ingredient.newType === 'component' ? 'newComponent' : 'newIngredient';
};

export const toIngredientRows = (ingredients: readonly DraftIngredient[]): DraftIngredientRow[] =>
  ingredients.map((ingredient) => ({
    ...ingredient,
    quantity: quantityText(ingredient.quantity),
    unit: ingredient.unit ?? '',
    choice: defaultChoice(ingredient),
  }));

const NEW_CHOICES: IngredientChoice[] = ['newIngredient', 'newComponent', 'eitherWay', 'skip'];

export const choicesFor = (row: Pick<DraftIngredient, 'match'>): IngredientChoice[] =>
  row.match ? ['match', ...NEW_CHOICES] : NEW_CHOICES;

/** The cook still has to say whether to buy or make it. */
export const needsDecision = (row: Pick<DraftIngredientRow, 'choice'>): boolean => row.choice === null;

export const undecidedCount = (rows: readonly DraftIngredientRow[]): number => rows.filter(needsDecision).length;

/** A staple is offered only for an ingredient the dish adds. */
export const canBeStaple = (row: Pick<DraftIngredientRow, 'choice'>): boolean => row.choice === 'newIngredient';

function toLine(row: DraftIngredientRow): NewDishLine | null {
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

export const toNewDishLines = (rows: readonly DraftIngredientRow[]): NewDishLine[] =>
  rows.map(toLine).filter((line): line is NewDishLine => line !== null);

const uniqueNames = (rows: readonly DraftIngredientRow[], choices: readonly IngredientChoice[]) =>
  new Set(rows.filter((row) => row.choice !== null && choices.includes(row.choice)).map((row) => row.name.toLowerCase())).size;

/** How many ingredients and components creating the dish will add; buy-or-make adds one of each. */
export const countNew = (rows: readonly DraftIngredientRow[]) => ({
  ingredients: uniqueNames(rows, ['newIngredient', 'eitherWay']),
  components: uniqueNames(rows, ['newComponent', 'eitherWay']),
});
