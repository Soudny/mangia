import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import type { z } from 'zod';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishKind } from '@mangia/contracts/cookbook';
import { CreateDishCommand } from '@mangia/contracts/dishes';
import { useCreateDish } from '../api/use-create-dish';
import { dishPath } from '../model/dishes-path';

const NewDishFields = CreateDishCommand.pick({ name: true, description: true });
export type NewDishValues = z.input<typeof NewDishFields>;

export function useNewDishForm(kind: DishKind) {
  const t = useT();
  const navigate = useNavigate();
  const createDish = useCreateDish();
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<NewDishValues, unknown, z.output<typeof NewDishFields>>({
    resolver: zodResolver(NewDishFields),
    defaultValues: { name: '', description: '' },
  });
  const name = useWatch({ control: form.control, name: 'name' });

  const submit = form.handleSubmit((values) => {
    createDish.mutate(
      { ...values, kind, versionName: t('dishes.firstVersion') },
      {
        onSuccess: ({ id }) => {
          void navigate(dishPath(id));
        },
      },
    );
  });

  return {
    isOpen,
    open: () => {
      setIsOpen(true);
    },
    close: () => {
      setIsOpen(false);
    },
    register: form.register,
    submit,
    canSubmit: name.trim().length > 0 && !createDish.isPending,
    error: createDish.error,
  };
}
