import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { IngredientListItem, UpdateIngredientCommand } from '@mangia/contracts/ingredients';
import { useUpdateIngredient } from '../api/use-update-ingredient';

const Name = z.string().trim().max(100);
const RenameIngredientForm = z
  .object({ nameHr: Name, nameEn: Name })
  .refine((values) => values.nameHr !== '' || values.nameEn !== '', { error: 'Keep one of its names', path: ['nameHr'] });
export type RenameValues = z.infer<typeof RenameIngredientForm>;

type Dirty = Partial<Record<keyof RenameValues, boolean | undefined>>;

/** Only the names the cook changed are sent; one emptied is sent as null, to be translated again from the other. */
export function renameChanges(values: RenameValues, dirty: Dirty): UpdateIngredientCommand {
  const changes: UpdateIngredientCommand = {};
  if (dirty.nameHr) changes.nameHr = values.nameHr === '' ? null : values.nameHr;
  if (dirty.nameEn) changes.nameEn = values.nameEn === '' ? null : values.nameEn;
  return changes;
}

export function useRenameIngredientForm(ingredient: IngredientListItem) {
  const updateIngredient = useUpdateIngredient();
  const [isEditing, setIsEditing] = useState(false);
  const form = useForm<RenameValues>({
    resolver: zodResolver(RenameIngredientForm),
    values: { nameHr: ingredient.nameHr ?? '', nameEn: ingredient.nameEn ?? '' },
  });

  const submit = form.handleSubmit((values) => {
    const changes = renameChanges(values, form.formState.dirtyFields);
    if (Object.keys(changes).length === 0) {
      setIsEditing(false);
      return;
    }
    updateIngredient.mutate(
      { id: ingredient.id, changes },
      {
        onSuccess: () => {
          setIsEditing(false);
        },
      },
    );
  });

  return {
    isEditing,
    startEditing: () => {
      setIsEditing(true);
    },
    stopEditing: () => {
      setIsEditing(false);
    },
    register: form.register,
    submit,
    isSaving: updateIngredient.isPending,
    error: updateIngredient.error,
  };
}
