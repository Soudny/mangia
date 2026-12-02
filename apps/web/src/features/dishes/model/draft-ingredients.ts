import type { DraftIngredient, NewDishLine } from '@mangia/contracts/dishes';
import { quantityText, toQuantity } from './quantity';

/** What to do with one ingredient of a read recipe. */
export type IngredientChoice = 'match' | 'newIngredient' | 'newComponent' | 'skip';

/** One ingredient of a read recipe as the cook edits it: its amount as typed, its unit ('' for a count), and the choice. */
export type DraftIngredientRow = Omit<DraftIngredient, 'quantity' | 'unit'> & { quantity: string; unit: string; choice: IngredientChoice };

export type DraftIngredientChange = Partial<Pick<DraftIngredientRow, 'quantity' | 'unit' | 'choice'>>;

export const defaultChoice = (ingredient: DraftIngredient): IngredientChoice => {
  if (ingredient.match) return 'match';
  return ingredient.newType === 'component' ? 'newComponent' : 'newIngredient';
};

export const toIngredientRows = (ingredients: readonly DraftIngredient[]): DraftIngredientRow[] =>
  ingredients.map((ingredient) => ({
    ...ingredient,
    quantity: quantityText(ingredient.quantity),
    unit: ingredient.unit ?? '',
    choice: defaultChoice(ingredient),
  }));

export const choicesFor = (row: Pick<DraftIngredient, 'match'>): IngredientChoice[] =>
  row.match ? ['match', 'newIngredient', 'newComponent', 'skip'] : ['newIngredient', 'newComponent', 'skip'];

function toLine(row: DraftIngredientRow): NewDishLine | null {
  const extras = { quantity: toQuantity(row.quantity), unit: row.unit || null, note: row.note };
  if (row.choice === 'skip') return null;
  if (row.choice === 'match')
    return row.match ? { target: { kind: 'existing', ref: { type: row.match.type, id: row.match.id } }, ...extras } : null;
  return { target: { kind: 'new', type: row.choice === 'newComponent' ? 'component' : 'ingredient', name: row.name }, ...extras };
}

export const toNewDishLines = (rows: readonly DraftIngredientRow[]): NewDishLine[] =>
  rows.map(toLine).filter((line): line is NewDishLine => line !== null);

const uniqueNames = (rows: readonly DraftIngredientRow[], choice: IngredientChoice) =>
  new Set(rows.filter((row) => row.choice === choice).map((row) => row.name.toLowerCase())).size;

/** How many ingredients and components creating the dish will add. */
export const countNew = (rows: readonly DraftIngredientRow[]) => ({
  ingredients: uniqueNames(rows, 'newIngredient'),
  components: uniqueNames(rows, 'newComponent'),
});
