import { useId, useRef } from 'react';
import { useT } from '@/shared/i18n/use-i18n';
import type { NamedRef } from '@mangia/contracts/cookbook';
import { RefPickerListbox } from '../components/ref-picker-listbox';
import { useRefPicker } from '../hooks/use-ref-picker';

type Props = {
  value: NamedRef | null;
  /** The name of a new ingredient, created when the recipe is saved, while there is no `value`. */
  newName?: string;
  onChange: (ref: NamedRef) => void;
  excludeComponentId?: number;
  shouldAutoFocus?: boolean;
};

export function RefPicker({ value, newName, onChange, excludeComponentId, shouldAutoFocus = false }: Props) {
  const t = useT();
  const listId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const picker = useRefPicker({ wrapperRef, value, pendingName: newName, onChange, excludeComponentId });
  return (
    <div ref={wrapperRef} className="relative min-w-0 flex-1">
      <input
        className="input"
        role="combobox"
        aria-expanded={picker.isOpen}
        aria-controls={listId}
        aria-label={t('versions.pickRef')}
        placeholder={t('picker.search')}
        autoFocus={shouldAutoFocus}
        value={picker.text}
        onFocus={picker.open}
        onChange={(event) => {
          picker.type(event.target.value);
        }}
        onKeyDown={picker.onKeyDown}
      />
      {value?.type === 'component' && !picker.isOpen ? (
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted">
          {t('dishes.kindComponent')}
        </span>
      ) : null}
      {!value && newName && !picker.isOpen ? (
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-basil">
          {t('revise.newIngredient')}
        </span>
      ) : null}
      {picker.isOpen ? (
        <RefPickerListbox
          id={listId}
          options={picker.options}
          active={picker.active}
          createName={picker.canCreate ? picker.newName : null}
          onChoose={picker.choose}
        />
      ) : null}
    </div>
  );
}
