import { useState } from 'react';
import { toggleId } from '../model/toggle-id';

export function useDishSelection() {
  const [selected, setSelected] = useState<number[]>([]);
  return {
    selected,
    isSelected: (id: number) => selected.includes(id),
    toggle: (id: number) => {
      setSelected((current) => toggleId(current, id));
    },
    replace: setSelected,
    clear: () => {
      setSelected([]);
    },
  };
}
