import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { UpdateDishCommand, type DishDetails } from '@mangia/contracts/dishes';
import { useUpdateDish } from '../api/use-update-dish';

export type DishDetailsValues = z.input<typeof UpdateDishCommand>;

export function useDishDetailsForm(dish: DishDetails) {
  const updateDish = useUpdateDish();
  const [isEditing, setIsEditing] = useState(false);
  const form = useForm<DishDetailsValues, unknown, UpdateDishCommand>({
    resolver: zodResolver(UpdateDishCommand),
    values: {
      name: dish.name,
      description: dish.description ?? '',
      course: dish.course,
      storeBoughtIngredientId: dish.storeBought?.id ?? null,
      canFreeze: dish.canFreeze,
    },
  });
  const name = useWatch({ control: form.control, name: 'name' });

  const submit = form.handleSubmit((changes) => {
    updateDish.mutate(
      { id: dish.id, changes },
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
    canSave: (name ?? '').trim().length > 0,
    error: updateDish.error,
  };
}
