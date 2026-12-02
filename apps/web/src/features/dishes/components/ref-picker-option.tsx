import type { ReactNode } from 'react';

type Props = { isActive: boolean; isCreate?: boolean; onChoose: () => void; children: ReactNode };

export function RefPickerOption({ isActive, isCreate = false, onChoose, children }: Props) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={isActive}
      className={`block w-full px-3 py-1.5 text-left text-sm ${isCreate ? 'text-basil' : ''} ${isActive ? 'bg-basil-soft' : 'hover:bg-paper'}`}
      onMouseDown={(event) => {
        event.preventDefault();
      }}
      onClick={onChoose}
    >
      {children}
    </button>
  );
}
