import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { IngredientName, type IngredientListItem, type UpdateIngredientCommand } from '@mangia/contracts/ingredients';
import { useUpdateIngredient } from '../api/use-update-ingredient';

const Translation = z.string().trim().max(100);
const RenameIngredientForm = z.object({ name: IngredientName, nameHr: Translation, nameEn: Translation });
export type RenameValues = z.infer<typeof RenameIngredientForm>;

type Dirty = Partial<Record<keyof RenameValues, boolean | undefined>>;

/**
 * Only what the cook changed is sent: a new name without new translations has them worked out again, while a
 * translation left empty is not saved.
 */
export function renameChanges(values: RenameValues, dirty: Dirty): UpdateIngredientCommand {
  const changes: UpdateIngredientCommand = {};
  if (dirty.name) changes.name = values.name;
  if (dirty.nameHr && values.nameHr !== '') changes.nameHr = values.nameHr;
  if (dirty.nameEn && values.nameEn !== '') changes.nameEn = values.nameEn;
  return changes;
}

export function useRenameIngredientForm(ingredient: IngredientListItem) {
  const updateIngredient = useUpdateIngredient();
  const [isEditing, setIsEditing] = useState(false);
  const form = useForm<RenameValues>({
    resolver: zodResolver(RenameIngredientForm),
    values: { name: ingredient.name, nameHr: ingredient.nameHr ?? '', nameEn: ingredient.nameEn ?? '' },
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
