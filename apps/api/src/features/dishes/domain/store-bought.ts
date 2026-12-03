import type { DishKind } from '@mangia/contracts/cookbook';
import type { LineInput } from '@mangia/contracts/dishes';
import { ValidationError } from '../../../shared/errors/app-error.js';

export function assertCanBeBought(kind: DishKind): void {
  if (kind !== 'component') {
    throw new ValidationError('only_components_store_bought', 'Only components can have a store-bought alternative');
  }
}

export function assertAllStoreBought(componentIds: readonly number[], storeBought: ReadonlyMap<number, number>): void {
  if (componentIds.some((id) => !storeBought.has(id))) {
    throw new ValidationError('no_store_bought', 'That component has no store-bought alternative');
  }
}

/** The lines with each listed component bought instead of made: its item lines use its store-bought ingredient. */
export function buyInstead(lines: readonly LineInput[], storeBought: ReadonlyMap<number, number>): LineInput[] {
  return lines.map((line) => {
    if (line.kind !== 'item' || line.ref.type !== 'component') return line;
    const ingredientId = storeBought.get(line.ref.id);
    return ingredientId === undefined ? line : { ...line, ref: { type: 'ingredient', id: ingredientId } };
  });
}
