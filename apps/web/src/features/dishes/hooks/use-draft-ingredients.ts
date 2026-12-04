import { useState } from 'react';
import type { NamedRef } from '@mangia/contracts/cookbook';
import type { DraftIngredient } from '@mangia/contracts/dishes';
import {
  countNew,
  pickedRow,
  toIngredientRows,
  undecidedCount,
  type DraftIngredientChange,
  type DraftIngredientRow,
} from '../model/draft-ingredients';

const changed = (rows: DraftIngredientRow[], index: number, change: (row: DraftIngredientRow) => DraftIngredientRow) =>
  rows.map((row, at) => (at === index ? change(row) : row));

/** The ingredients of a new dish: a read recipe's as the cook decides on them, and ones they add, with those of the components it makes. */
export function useDraftIngredients() {
  const [rows, setRows] = useState<DraftIngredientRow[]>([]);
  return {
    rows,
    fill: (ingredients: readonly DraftIngredient[]) => {
      setRows(toIngredientRows(ingredients));
    },
    /** Adds one of the cook's own ingredients or components. */
    add: (ref: NamedRef) => {
      setRows((current) => [...current, pickedRow(ref)]);
    },
    change: (index: number, change: DraftIngredientChange) => {
      setRows((current) => changed(current, index, (row) => ({ ...row, ...change })));
    },
    /** Changes an ingredient of the recipe of the component at `index`. */
    changeInRecipe: (index: number, at: number, change: DraftIngredientChange) => {
      setRows((current) =>
        changed(current, index, (row) =>
          row.recipe
            ? { ...row, recipe: { ...row.recipe, ingredients: changed(row.recipe.ingredients, at, (sub) => ({ ...sub, ...change })) } }
            : row,
        ),
      );
    },
    newCount: countNew(rows),
    undecided: undecidedCount(rows),
  };
}
