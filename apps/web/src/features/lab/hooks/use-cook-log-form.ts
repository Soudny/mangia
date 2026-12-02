import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type SubmitEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { useDish } from '@/shared/api/use-dish';
import { useVersion } from '@/shared/api/use-version';
import { todayIso } from '@/shared/format/format-date';
import { CreateCookLogCommand } from '@mangia/contracts/lab';
import { useCreateCookLog } from '../api/use-create-cook-log';
import { defaultChoices, defaultVersionId, slotLines, toLoggedChoices, type ChoiceValues } from '../model/choice-defaults';

type FormValues = z.input<typeof CreateCookLogCommand>;

type Options = { fixedDishId?: number; onLogged?: (dishId: number) => void };

export function useCookLogForm({ fixedDishId, onLogged }: Options) {
  const createCookLog = useCreateCookLog();
  const [dishId, setDishId] = useState<number | null>(fixedDishId ?? null);
  const [pickedVersionId, setPickedVersionId] = useState<number | null>(null);
  const [pickedChoices, setPickedChoices] = useState<ChoiceValues>({});
  const dish = useDish(dishId);
  const versionId = pickedVersionId ?? defaultVersionId(dish.data);
  const version = useVersion(versionId);
  const slots = slotLines(version.data);
  const choices = { ...defaultChoices(slots), ...pickedChoices };

  const form = useForm<FormValues, unknown, CreateCookLogCommand>({
    resolver: zodResolver(CreateCookLogCommand),
    defaultValues: { versionId: null, cookedAt: todayIso(), rating: null, notes: '', choices: [] },
  });
  const watchedRating = useWatch({ control: form.control, name: 'rating' });
  const rating = typeof watchedRating === 'number' ? watchedRating : null;

  const handleValid = form.handleSubmit((command) => {
    createCookLog.mutate(command, {
      onSuccess: () => {
        form.setValue('rating', null);
        form.resetField('notes');
        if (dishId !== null) onLogged?.(dishId);
      },
    });
  });

  return {
    dish,
    dishId,
    version,
    versionId,
    slots,
    choices,
    rating,
    register: form.register,
    hasInvalidInput: Object.keys(form.formState.errors).length > 0,
    pickDish: (id: number | null) => {
      setDishId(id);
      setPickedVersionId(null);
      setPickedChoices({});
    },
    pickVersion: (id: number) => {
      setPickedVersionId(id);
      setPickedChoices({});
    },
    pickChoice: (slotName: string, key: string) => {
      setPickedChoices({ ...pickedChoices, [slotName]: key });
    },
    setRating: (value: number | null) => {
      form.setValue('rating', value);
    },
    submit: (event: SubmitEvent<HTMLFormElement>) => {
      if (versionId === null || dishId === null) {
        event.preventDefault();
        return;
      }
      form.setValue('versionId', versionId);
      form.setValue('choices', toLoggedChoices(choices));
      void handleValid(event);
    },
    canSubmit: versionId !== null && !createCookLog.isPending,
    isLogged: createCookLog.isSuccess,
    error: createCookLog.error,
  };
}
