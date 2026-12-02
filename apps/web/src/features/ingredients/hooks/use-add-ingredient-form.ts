import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { CreateIngredientCommand, type IngredientListItem } from '@mangia/contracts/ingredients';
import { useCreateIngredient } from '../api/use-create-ingredient';
import { findDuplicateIngredient } from '../model/find-duplicate-ingredient';

type FormValues = z.input<typeof CreateIngredientCommand>;

const EMPTY: FormValues = { name: '', isStaple: false };

export function useAddIngredientForm(existing: readonly IngredientListItem[]) {
  const createIngredient = useCreateIngredient();
  const form = useForm<FormValues, unknown, CreateIngredientCommand>({
    resolver: zodResolver(CreateIngredientCommand),
    defaultValues: EMPTY,
  });
  const name = useWatch({ control: form.control, name: 'name' });
  const duplicate = findDuplicateIngredient(existing, name);

  const submit = form.handleSubmit((command) => {
    createIngredient.mutate(command, {
      onSuccess: () => {
        form.reset(EMPTY);
      },
    });
  });

  return {
    register: form.register,
    name,
    duplicate,
    submit,
    canSubmit: name.trim().length > 0 && !duplicate && !createIngredient.isPending,
    error: createIngredient.error,
  };
}
