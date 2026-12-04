import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { z } from 'zod';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishKind } from '@mangia/contracts/cookbook';
import { CreateDishCommand, type RecipeDraft, durationText } from '@mangia/contracts/dishes';
import { useCreateDish } from '../api/use-create-dish';
import { dishPath } from '../model/dishes-path';
import { toNewDishLines } from '../model/draft-ingredients';
import { toMakeAhead, toServings } from '../model/version-changes';
import { useDraftIngredients } from './use-draft-ingredients';
import { useNewDishPhoto } from './use-new-dish-photo';

const NewDishFields = CreateDishCommand.pick({ name: true, description: true, course: true }).extend({
  servings: z.string(),
  makeAhead: z.string().refine((text) => toMakeAhead(text) !== undefined),
  instructions: z.string().max(20_000),
});
export type NewDishValues = z.input<typeof NewDishFields>;

const EMPTY: NewDishValues = { name: '', description: '', course: null, servings: '', makeAhead: '', instructions: '' };

export function useNewDishForm(kind: DishKind) {
  const t = useT();
  const navigate = useNavigate();
  const createDish = useCreateDish();
  const [isOpen, setIsOpen] = useState(false);
  const ingredients = useDraftIngredients();
  const form = useForm<NewDishValues, unknown, z.output<typeof NewDishFields>>({
    resolver: zodResolver(NewDishFields),
    defaultValues: EMPTY,
  });
  const name = useWatch({ control: form.control, name: 'name' });
  const photo = useNewDishPhoto(useWatch({ control: form.control, name: 'instructions' }));

  const submit = form.handleSubmit(({ servings, makeAhead, ...values }) => {
    createDish.mutate(
      {
        ...values,
        servings: toServings(servings),
        makeAheadMinutes: toMakeAhead(makeAhead) ?? null,
        kind,
        versionName: t('dishes.firstVersion'),
        lines: toNewDishLines(ingredients.rows),
        image: photo.image,
      },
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
      ingredients.clear();
      photo.reset();
    },
    register: form.register,
    fillFromDraft: (draft: RecipeDraft) => {
      form.reset({
        name: draft.name,
        description: draft.description ?? '',
        course: draft.course,
        servings: draft.servings === null ? '' : String(draft.servings),
        makeAhead: draft.makeAheadMinutes === null ? '' : durationText(draft.makeAheadMinutes),
        instructions: draft.instructions,
      });
      ingredients.fill(draft.ingredients);
      photo.reset(draft.imageUrl);
    },
    photo,
    ingredients,
    hasInvalidMakeAhead: form.formState.errors.makeAhead !== undefined,
    submit,
    canSubmit: name.trim().length > 0 && ingredients.undecided === 0 && !createDish.isPending && !photo.isBusy,
    error: createDish.error,
  };
}
