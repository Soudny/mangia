import { useState, type ReactNode } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import type { NamedRef } from '@mangia/contracts/cookbook';

type Props = { renderPicker: (onPick: (ref: NamedRef) => void) => ReactNode; onAdd: (ref: NamedRef) => void };

/** Adds one of the cook's ingredients or components to the new dish, picked from their list. */
export function AddDraftIngredient({ renderPicker, onAdd }: Props) {
  const t = useT();
  const [isPicking, setIsPicking] = useState(false);
  if (!isPicking) {
    return (
      <button
        type="button"
        className="btn-secondary mt-2"
        onClick={() => {
          setIsPicking(true);
        }}
      >
        {t('newDish.addIngredient')}
      </button>
    );
  }
  return (
    <div className="mt-2 flex items-center gap-2">
      {renderPicker((ref) => {
        onAdd(ref);
        setIsPicking(false);
      })}
      <button
        type="button"
        className="btn-ghost"
        onClick={() => {
          setIsPicking(false);
        }}
      >
        {t('common.cancel')}
      </button>
    </div>
  );
}
