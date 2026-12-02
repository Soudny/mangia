import type { KeyboardEvent } from 'react';

export type PickerKeyContext = {
  isOpen: boolean;
  active: number;
  total: number;
  setIsOpen: (isOpen: boolean) => void;
  setActive: (update: (active: number) => number) => void;
  choose: (index: number) => void;
  close: () => void;
};

export function handlePickerKey(
  event: KeyboardEvent<HTMLInputElement>,
  { isOpen, active, total, setIsOpen, setActive, choose, close }: PickerKeyContext,
) {
  switch (event.key) {
    case 'ArrowDown': {
      event.preventDefault();
      setIsOpen(true);
      setActive((current) => Math.min(current + 1, total - 1));
      break;
    }
    case 'ArrowUp': {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
      break;
    }
    case 'Enter': {
      if (!isOpen || total === 0) return;
      event.preventDefault();
      choose(active);
      break;
    }
    case 'Escape': {
      close();
      break;
    }
  }
}
