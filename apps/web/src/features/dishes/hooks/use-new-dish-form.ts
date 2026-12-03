import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishKind } from '@mangia/contracts/cookbook';
import { CreateDishCommand, type RecipeDraft } from '@mangia/contracts/dishes';
import { useCreateDish } from '../api/use-create-dish';
import { dishPath } from '../model/dishes-path';
import {
  undecidedCount,
  countNew,
  toIngredientRows,
  toNewDishLines,
  type DraftIngredientChange,
  type DraftIngredientRow,
} from '../model/draft-ingredients';
import { toServings } from '../model/version-changes';

const NewDishFields = CreateDishCommand.pick({ name: true, description: true, course: true }).extend({
  servings: z.string(),
  instructions: z.string().max(20_000),
});
export type NewDishValues = z.input<typeof NewDishFields>;

const EMPTY: NewDishValues = { name: '', description: '', course: null, servings: '', instructions: '' };

export function useNewDishForm(kind: DishKind) {
  const t = useT();
  const navigate = useNavigate();
  const createDish = useCreateDish();
  const [isOpen, setIsOpen] = useState(false);
  const [ingredients, setIngredients] = useState<DraftIngredientRow[]>([]);
  const form = useForm<NewDishValues, unknown, z.output<typeof NewDishFields>>({
    resolver: zodResolver(NewDishFields),
    defaultValues: EMPTY,
  });
  const name = useWatch({ control: form.control, name: 'name' });

  const submit = form.handleSubmit(({ servings, ...values }) => {
    createDish.mutate(
      { ...values, servings: toServings(servings), kind, versionName: t('dishes.firstVersion'), lines: toNewDishLines(ingredients) },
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
      form.reset(EMPTY);
      setIngredients([]);
    },
    register: form.register,
    fillFromDraft: (draft: RecipeDraft) => {
      form.reset({
        name: draft.name,
        description: draft.description ?? '',
        course: draft.course,
        servings: draft.servings === null ? '' : String(draft.servings),
        instructions: draft.instructions,
      });
      setIngredients(toIngredientRows(draft.ingredients));
    },
    ingredients,
    newIngredientCount: countNew(ingredients),
    changeIngredient: (index: number, change: DraftIngredientChange) => {
      setIngredients((rows) => rows.map((row, at) => (at === index ? { ...row, ...change } : row)));
    },
    submit,
    undecided: undecidedCount(ingredients),
    canSubmit: name.trim().length > 0 && undecidedCount(ingredients) === 0 && !createDish.isPending,
    error: createDish.error,
  };
}
