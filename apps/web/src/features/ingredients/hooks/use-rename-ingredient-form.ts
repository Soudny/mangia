import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CreateIngredientCommand, type IngredientListItem } from '@mangia/contracts/ingredients';
import { useUpdateIngredient } from '../api/use-update-ingredient';

const RenameIngredientCommand = CreateIngredientCommand.pick({ name: true });
type RenameValues = { name: string };

export function useRenameIngredientForm(ingredient: IngredientListItem) {
  const updateIngredient = useUpdateIngredient();
  const [isEditing, setIsEditing] = useState(false);
  const form = useForm<RenameValues>({ resolver: zodResolver(RenameIngredientCommand), values: { name: ingredient.name } });

  const submit = form.handleSubmit((changes) => {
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
    error: updateIngredient.error,
  };
}
