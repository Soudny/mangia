import { useState, type KeyboardEvent, type RefObject } from 'react';
import { useDishes } from '@/shared/api/use-dishes';
import { useIngredients } from '@/shared/api/use-ingredients';
import type { NamedRef } from '@mangia/contracts/cookbook';
import { useCreateIngredient } from '../api/use-create-ingredient';
import { canCreateIngredient, pickerOptions } from '../model/picker-options';
import { handlePickerKey } from './picker-key-handler';
import { useCloseOnOutsideClick } from './use-close-on-outside-click';

type Options = {
  wrapperRef: RefObject<HTMLElement | null>;
  value: NamedRef | null;
  /** Shown while there is no `value`: a new ingredient that is created when the recipe is saved. */
  pendingName?: string;
  onChange: (ref: NamedRef) => void;
  excludeComponentId?: number;
};

export function useRefPicker({ wrapperRef, value, pendingName = '', onChange, excludeComponentId }: Options) {
  const ingredients = useIngredients();
  const components = useDishes('component');
  const createIngredient = useCreateIngredient();
  const [isOpen, setIsOpen] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  const text = typed ?? value?.name ?? pendingName;
  const ingredientList = ingredients.data ?? [];
  const options = pickerOptions({ ingredients: ingredientList, components: components.data ?? [], text, value, excludeComponentId });
  const canCreate = canCreateIngredient(ingredientList, text, value);
  const newName = text.trim();

  const close = () => {
    setIsOpen(false);
    setTyped(null);
  };
  useCloseOnOutsideClick(wrapperRef, isOpen, close);

  const pick = (ref: NamedRef) => {
    onChange(ref);
    close();
  };

  const choose = (index: number) => {
    const option = options[index];
    if (option) {
      pick(option);
      return;
    }
    if (!canCreate) {
      setIsOpen(false);
      return;
    }
    createIngredient.mutate(
      { name: newName, isStaple: false },
      {
        onSuccess: ({ id }) => {
          pick({ type: 'ingredient', id, name: newName });
        },
      },
    );
  };

  const total = options.length + (canCreate ? 1 : 0);

  return {
    isOpen,
    text,
    options,
    active,
    canCreate,
    newName,
    choose,
    open: () => {
      setIsOpen(true);
    },
    type: (next: string) => {
      setTyped(next);
      setActive(0);
      setIsOpen(true);
    },
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      handlePickerKey(event, { isOpen, active, total, setIsOpen, setActive, choose, close });
    },
  };
}
